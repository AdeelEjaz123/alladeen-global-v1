import { createClient, type User } from '@supabase/supabase-js';
import type { NextFunction, Request, Response } from 'express';
import { config } from './env.js';
import { ApiError } from './errors.js';

const authClient = createClient(config.SUPABASE_URL, config.SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

declare global {
  namespace Express {
    interface Request {
      authUser?: User;
    }
  }
}

export async function requireSupabaseUser(
  request: Request,
  _response: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = request.header('authorization');
  const match = authorization?.match(/^Bearer ([^\s]+)$/);
  if (!match) {
    next(new ApiError(401, 'Sign in to continue.'));
    return;
  }

  try {
    const { data, error } = await authClient.auth.getUser(match[1]);
    if (error || !data.user) {
      next(new ApiError(401, 'Your sign-in session is invalid or expired. Please sign in again.'));
      return;
    }
    request.authUser = data.user;
    next();
  } catch {
    next(new ApiError(503, 'Authentication could not be verified right now. Please try again.'));
  }
}

export function authenticatedUser(request: Request): User {
  if (!request.authUser) throw new ApiError(401, 'Sign in to continue.');
  return request.authUser;
}
