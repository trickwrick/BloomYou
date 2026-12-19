import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(
  err: Error | AppError | { name?: string; code?: number; message?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err instanceof AppError ? err.statusCode : 500;
  let message = err.message || 'Something went wrong';

  if (err && typeof err === 'object' && 'name' in err && err.name === 'ValidationError') {
    statusCode = 400;
  } else if (err && typeof err === 'object' && 'code' in err && err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value for a unique field (slug or sku).';
  } else if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
