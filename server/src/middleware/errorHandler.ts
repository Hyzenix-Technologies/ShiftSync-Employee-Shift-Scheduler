import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';

export class AppError extends Error {
  statusCode: number;
  details?: Record<string, string>;

  constructor(statusCode: number, message: string, details?: Record<string, string>) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} was not found`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message, details: error.details });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.fromEntries(
      Object.entries(error.errors).map(([field, issue]) => [field, issue.message]),
    );
    res.status(400).json({ message: 'Please correct the highlighted fields', details });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: 'The provided record identifier is invalid' });
    return;
  }

  if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
    res.status(409).json({ message: 'An employee with that email already exists' });
    return;
  }

  console.error(error);
  res.status(500).json({ message: 'An unexpected server error occurred' });
};
