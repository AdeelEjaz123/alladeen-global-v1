import { supabase } from './supabase';

const apiBaseUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

async function fetchApi(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${apiBaseUrl}${path}`, init);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Cannot reach the dashboard API at ${apiBaseUrl}. Start it with "npm run dev:api" and check that backend/.env is configured.`,
      );
    }
    throw error;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Sign in to continue.');

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetchApi(path, { ...init, headers });
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message = typeof body === 'object'
      && body !== null
      && 'error' in body
      && typeof body.error === 'string'
      ? body.error
      : `The request failed (${response.status}).`;
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path);
}

export function apiSend<T>(
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
): Promise<T> {
  return request<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiSend<T>(path, 'POST', body);
}

export function apiPut<T>(path: string, body?: unknown): Promise<T> {
  return apiSend<T>(path, 'PUT', body);
}

export function apiUpload<T>(path: string, file: File, documentType: string): Promise<T> {
  const body = new FormData();
  body.set('document_type', documentType);
  body.set('file', file);
  return request<T>(path, { method: 'POST', body });
}

export async function apiDownload(path: string): Promise<Blob> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Sign in to continue.');

  const response = await fetchApi(path, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message = typeof body === 'object'
      && body !== null
      && 'error' in body
      && typeof body.error === 'string'
      ? body.error
      : `The request failed (${response.status}).`;
    throw new Error(message);
  }
  return response.blob();
}
