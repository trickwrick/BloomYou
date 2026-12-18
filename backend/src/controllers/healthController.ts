import { Request, Response } from 'express';

export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: 'BloomYou API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
}
