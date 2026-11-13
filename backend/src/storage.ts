import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import type { Express } from 'express';
import { config } from './env.js';
import { ApiError } from './errors.js';

export const MAX_DOCUMENT_SIZE = 15 * 1024 * 1024;
export const allowedDocumentTypes = [
  'profile_photo',
  'cv',
  'national_id_front',
  'national_id_back',
  'police_certificate',
  'family_registration_certificate',
  'medical_certificate',
  'passport',
  'education_certificate',
  'experience_certificate',
  'professional_certificate',
  'driving_licence',
] as const;

export type DocumentType = typeof allowedDocumentTypes[number];

const mimeExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};

function isOleCompoundDocument(buffer: Buffer): boolean {
  return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from('D0CF11E0A1B11AE1', 'hex'));
}

export async function inspectDocument(
  file: Express.Multer.File,
  documentType: DocumentType,
): Promise<{ contentType: string; extension: string; safeName: string }> {
  if (file.size < 1 || file.size > MAX_DOCUMENT_SIZE) {
    throw new ApiError(400, 'Documents must be between 1 byte and 15 MB.');
  }

  const extension = file.originalname.split('.').pop()?.toLowerCase() ?? '';
  const detected = await fileTypeFromBuffer(file.buffer);
  let contentType = detected?.mime ?? '';

  if (extension === 'doc' && isOleCompoundDocument(file.buffer)) {
    contentType = 'application/msword';
  } else if (
    extension === 'docx'
    && contentType === 'application/zip'
    && file.buffer.includes(Buffer.from('[Content_Types].xml'))
    && file.buffer.includes(Buffer.from('word/document.xml'))
  ) {
    contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }

  if (!mimeExtensions[contentType] || extension !== mimeExtensions[contentType]) {
    throw new ApiError(400, 'This file type is not supported. Use JPG, PNG, WebP, PDF, DOC, or DOCX.');
  }

  if (documentType === 'profile_photo' && !contentType.startsWith('image/')) {
    throw new ApiError(400, 'Profile photos must be JPG, PNG, or WebP images.');
  }

  const safeName = file.originalname
    .replace(/[\\/]/g, '')
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .trim()
    .slice(0, 255);
  if (!safeName) throw new ApiError(400, 'Provide a valid file name.');
  return { contentType, extension, safeName };
}

function privatePath(storageKey: string): string {
  const absolutePath = resolve(config.uploadDirectory, storageKey);
  if (!absolutePath.startsWith(`${resolve(config.uploadDirectory)}${sep}`)) {
    throw new ApiError(500, 'Private document storage key is invalid.');
  }
  return absolutePath;
}

export async function savePrivateFile(
  userId: string,
  extension: string,
  buffer: Buffer,
): Promise<string> {
  const storageKey = `${userId}/${randomUUID()}.${extension}`;
  const absolutePath = privatePath(storageKey);
  await mkdir(resolve(absolutePath, '..'), { recursive: true, mode: 0o700 });
  await writeFile(absolutePath, buffer, { flag: 'wx', mode: 0o600 });
  return storageKey;
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  try {
    return await readFile(privatePath(storageKey));
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new ApiError(404, 'The private document file is not available.');
    }
    throw error;
  }
}

export async function removePrivateFile(storageKey: string): Promise<void> {
  try {
    await unlink(privatePath(storageKey));
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return;
    throw error;
  }
}
