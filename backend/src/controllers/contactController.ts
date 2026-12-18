import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { ContactInquiry } from '../types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function submitContactInquiry(
  req: Request<unknown, unknown, Partial<ContactInquiry>>,
  res: Response,
  next: NextFunction
): void {
  try {
    const { email, name, message, type = 'contact' } = req.body;

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      throw new AppError('Please provide a valid email address.', 400);
    }

    if (type !== 'newsletter' && type !== 'contact') {
      throw new AppError('Invalid inquiry type.', 400);
    }

    if (type === 'contact' && message !== undefined && typeof message !== 'string') {
      throw new AppError('Message must be a valid string.', 400);
    }

    // Phase 1: Validated inquiry structure ready for future email/CRM integration
    res.status(200).json({
      success: true,
      message:
        type === 'newsletter'
          ? 'Thank you for joining the BloomYou list.'
          : 'Your inquiry has been received.',
      data: {
        email: email.trim().toLowerCase(),
        name: name?.trim() || undefined,
        type,
        receivedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
}
