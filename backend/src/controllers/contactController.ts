import { Request, Response, NextFunction } from 'express';
import { AppError } from '../middleware/errorHandler';
import { ContactInquiry } from '../types';
import { connectDB } from '../config/db';
import { Inquiry } from '../models/Inquiry';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitContactInquiry(
  req: Request<unknown, unknown, Partial<ContactInquiry>>,
  res: Response,
  next: NextFunction
): Promise<void> {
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

    await connectDB();

    const saved = await Inquiry.create({
      email: email.trim().toLowerCase(),
      name: name?.trim() || undefined,
      message: message?.trim() || undefined,
      type,
    });

    res.status(201).json({
      success: true,
      message:
        type === 'newsletter'
          ? 'Thank you for joining the BloomYou list.'
          : 'Your inquiry has been received.',
      data: {
        id: saved._id,
        email: saved.email,
        name: saved.name,
        type: saved.type,
        receivedAt: saved.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}
