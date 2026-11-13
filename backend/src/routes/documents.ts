import { Router } from 'express';
import multer from 'multer';
import { asyncHandler, routeUuid } from '../http.js';
import { authenticatedUser } from '../auth.js';
import { inUserTransaction } from '../db.js';
import { ApiError } from '../errors.js';
import {
  inspectDocument,
  MAX_DOCUMENT_SIZE,
  readPrivateFile,
  removePrivateFile,
  savePrivateFile,
  type DocumentType,
} from '../storage.js';
import { documentTypeSchema, parsedBody } from '../validation.js';
import { z } from 'zod';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_DOCUMENT_SIZE, files: 1, fields: 1, fieldSize: 100 },
  fileFilter: (_request, file, callback) => {
    const acceptedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream',
    ];
    if (!acceptedTypes.includes(file.mimetype)) {
      callback(new ApiError(400, 'Upload a JPG, PNG, WebP, PDF, DOC, or DOCX file.'));
      return;
    }
    callback(null, true);
  },
});

const documentBody = z.object({
  document_type: documentTypeSchema,
}).strict();

const publicDocumentColumns =
  'id, document_type, file_name, content_type, file_size, review_status, review_note, created_at, updated_at, reviewed_at';

function documentTypeFromBody(body: unknown): DocumentType {
  const parsed = parsedBody(documentBody, body);
  return parsed.document_type;
}

async function writeUpload(
  userId: string,
  file: Express.Multer.File | undefined,
  documentType: DocumentType,
): Promise<{ storageKey: string; safeName: string; contentType: string; size: number }> {
  if (!file) throw new ApiError(400, 'Choose a file to upload.');
  const inspected = await inspectDocument(file, documentType);
  const storageKey = await savePrivateFile(userId, inspected.extension, file.buffer);
  return {
    storageKey,
    safeName: inspected.safeName,
    contentType: inspected.contentType,
    size: file.size,
  };
}

async function resetProfileReviewIfRequired(
  client: import('pg').PoolClient,
  userId: string,
  documentType: DocumentType,
): Promise<void> {
  if (![
    'profile_photo',
    'cv',
    'national_id_front',
    'national_id_back',
  ].includes(documentType)) return;

  await client.query(
    `update job_seeker_profiles
     set review_status = 'draft', review_note = null, reviewer_id = null, verified_at = null
     where user_id = $1 and review_status <> 'draft'`,
    [userId],
  );
}

export const documentsRouter = Router();

documentsRouter.get('/', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const documents = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query(
      `select ${publicDocumentColumns}
       from job_seeker_documents where user_id = $1
      order by updated_at desc`,
      [user.id],
    );
    return rows;
  });
  response.json(documents);
}));

documentsRouter.post('/', upload.single('file'), asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const documentType = documentTypeFromBody(request.body);
  const uploaded = await writeUpload(user.id, request.file, documentType);
  let saved = false;
  try {
    const document = await inUserTransaction(user.id, async (client) => {
      const { rows } = await client.query(
        `insert into job_seeker_documents
          (user_id, document_type, storage_key, file_name, content_type, file_size)
         values ($1, $2, $3, $4, $5, $6)
         returning ${publicDocumentColumns}`,
        [user.id, documentType, uploaded.storageKey, uploaded.safeName, uploaded.contentType, uploaded.size],
      );
      await client.query(
        `insert into document_review_history
          (document_id, user_id, actor_id, action, new_status)
         values ($1, $2, $2, 'uploaded', 'pending_review')`,
        [rows[0].id, user.id],
      );
      await resetProfileReviewIfRequired(client, user.id, documentType);
      return rows[0];
    });
    saved = true;
    response.status(201).json(document);
  } finally {
    if (!saved) await removePrivateFile(uploaded.storageKey);
  }
}));

documentsRouter.put('/:documentId', upload.single('file'), asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const documentId = routeUuid(request.params.documentId);
  const file = request.file;
  if (!file) throw new ApiError(400, 'Choose a replacement file.');

  const existing = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query<{ document_type: DocumentType }>(
      `select document_type from job_seeker_documents
       where id = $1 and user_id = $2 for update`,
      [documentId, user.id],
    );
    if (!rows[0]) throw new ApiError(404, 'Document not found.');
    return rows[0];
  });

  const uploaded = await writeUpload(user.id, file, existing.document_type);
  let saved = false;
  try {
    const result = await inUserTransaction(user.id, async (client) => {
      const { rows: lockedRows } = await client.query<{ storage_key: string }>(
        `select storage_key from job_seeker_documents
         where id = $1 and user_id = $2 for update`,
        [documentId, user.id],
      );
      if (!lockedRows[0]) throw new ApiError(404, 'Document not found.');
      const { rows } = await client.query(
        `update job_seeker_documents
         set storage_key = $1, file_name = $2, content_type = $3, file_size = $4
         where id = $5 and user_id = $6
         returning ${publicDocumentColumns}`,
        [uploaded.storageKey, uploaded.safeName, uploaded.contentType, uploaded.size, documentId, user.id],
      );
      if (!rows[0]) throw new ApiError(404, 'Document not found.');
      await client.query(
        `insert into document_review_history
          (document_id, user_id, actor_id, action, previous_status, new_status)
         values ($1, $2, $2, 'replaced', $3, 'pending_review')`,
        [documentId, user.id, 'pending_review'],
      );
      await resetProfileReviewIfRequired(client, user.id, existing.document_type);
      return { document: rows[0], previousStorageKey: lockedRows[0].storage_key };
    });
    saved = true;
    try {
      await removePrivateFile(result.previousStorageKey);
    } catch {
      console.error('Unable to remove a superseded private document file.');
    }
    response.json(result.document);
  } finally {
    if (!saved) await removePrivateFile(uploaded.storageKey);
  }
}));

documentsRouter.get('/:documentId/file', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const document = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query<{
      storage_key: string;
      file_name: string;
      content_type: string;
    }>(
      `select storage_key, file_name, content_type from job_seeker_documents
       where id = $1 and user_id = $2`,
      [routeUuid(request.params.documentId), user.id],
    );
    if (!rows[0]) throw new ApiError(404, 'Document not found.');
    return rows[0];
  });
  const content = await readPrivateFile(document.storage_key);
  const safeDownloadName = document.file_name.replace(/["\\\r\n]/g, '_');
  response
    .set('Content-Type', document.content_type)
    .set('Content-Length', String(content.length))
    .set('Content-Disposition', `attachment; filename="${safeDownloadName}"`)
    .set('Cache-Control', 'private, no-store')
    .set('X-Content-Type-Options', 'nosniff')
    .send(content);
}));

documentsRouter.delete('/:documentId', asyncHandler(async (request, response) => {
  const user = authenticatedUser(request);
  const removed = await inUserTransaction(user.id, async (client) => {
    const { rows } = await client.query<{
      storage_key: string;
      document_type: DocumentType;
      id: string;
    }>(
      `select id, storage_key, document_type from job_seeker_documents
       where id = $1 and user_id = $2 for update`,
      [routeUuid(request.params.documentId), user.id],
    );
    if (!rows[0]) throw new ApiError(404, 'Document not found.');

    await client.query(
      'delete from job_seeker_documents where id = $1 and user_id = $2',
      [rows[0].id, user.id],
    );
    await resetProfileReviewIfRequired(client, user.id, rows[0].document_type);
    return rows[0];
  });

  try {
    await removePrivateFile(removed.storage_key);
  } catch {
    console.error('Unable to remove a deleted private document file.');
    throw new ApiError(500, 'The document record was removed, but local file cleanup failed. Contact support.');
  }
  response.status(204).end();
}));
