import crypto from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { AppError } from './errorHandler';

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  try {
    if (!env.jwtSecret) {
      throw new AppError(
        'Admin authentication is not configured on the server.',
        503
      );
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required.', 401);
    }

    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new AppError('Invalid authentication token.', 401);
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', env.jwtSecret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    if (
      signatureB64.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(signatureB64), Buffer.from(expectedSig))
    ) {
      throw new AppError('Invalid authentication token.', 401);
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as {
      role?: string;
      exp?: number;
    };

    if (payload.exp && Date.now() >= payload.exp * 1000) {
      throw new AppError('Authentication token expired.', 401);
    }

    if (payload.role !== 'admin') {
      throw new AppError('Admin privileges required.', 403);
    }

    next();
  } catch (error) {
    next(error);
  }
}

export interface CustomerRequest extends Request {
  customer?: {
    userId: string;
    phone: string;
  };
}

export function requireCustomer(
  req: CustomerRequest,
  _res: Response,
  next: NextFunction
): void {
  try {
    if (!env.jwtSecret) {
      throw new AppError('Authentication is not configured on the server.', 503);
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Please sign in with your mobile number.', 401);
    }

    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new AppError('Invalid authentication token.', 401);
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const expectedSig = crypto
      .createHmac('sha256', env.jwtSecret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url');

    if (
      signatureB64.length !== expectedSig.length ||
      !crypto.timingSafeEqual(Buffer.from(signatureB64), Buffer.from(expectedSig))
    ) {
      throw new AppError('Invalid authentication token.', 401);
    }

    const payload = JSON.parse(base64UrlDecode(payloadB64)) as {
      role?: string;
      userId?: string;
      phone?: string;
      exp?: number;
    };

    if (payload.exp && Date.now() >= payload.exp * 1000) {
      throw new AppError('Session expired. Please sign in again.', 401);
    }

    if (payload.role !== 'customer' || !payload.userId || !payload.phone) {
      throw new AppError('Customer authentication required.', 401);
    }

    req.customer = { userId: payload.userId, phone: payload.phone };
    next();
  } catch (error) {
    next(error);
  }
}
