import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { ApiError } from './errors.js';

const uuidSchema = z.string().uuid();

type AsyncHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => Promise<void>;

export function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (request, response, next) => {
    void Promise.resolve(handler(request, response, next)).catch(next);
  };
}

export function routeParam(value: string | string[] | undefined): string {
  if (typeof value !== 'string') throw new ApiError(400, 'The request path is invalid.');
  return value;
}

export function routeUuid(value: string | string[] | undefined): string {
  const parsed = uuidSchema.safeParse(routeParam(value));
  if (!parsed.success) throw new ApiError(400, 'The request path is invalid.');
  return parsed.data;
}
