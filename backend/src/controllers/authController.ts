import crypto from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { AppError } from '../middleware/errorHandler';

const DUMMY_OTP = '123456';

function signJwt(payload: Record<string, unknown>, secret: string): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' })
  ).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export async function sendOtp(
  req: Request<unknown, unknown, { phone?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const phone = String(req.body.phone || '').replace(/\D/g, '');
    if (phone.length < 10 || phone.length > 15) {
      throw new AppError('Please enter a valid 10-digit mobile number.', 400);
    }

    // Dummy OTP mode: always accepts 123456 until SMS provider is connected
    res.status(200).json({
      success: true,
      message: 'OTP sent! (Demo mode: use 123456)',
      data: {
        phone,
        demoOtp: DUMMY_OTP,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(
  req: Request<unknown, unknown, { phone?: string; otp?: string; name?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!env.jwtSecret) {
      throw new AppError('Authentication secret is not configured.', 503);
    }

    const phone = String(req.body.phone || '').replace(/\D/g, '');
    const otp = String(req.body.otp || '').trim();
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : undefined;

    if (phone.length < 10 || phone.length > 15) {
      throw new AppError('Please enter a valid mobile number.', 400);
    }

    if (otp !== DUMMY_OTP) {
      throw new AppError('Invalid OTP. Use 123456 for demo verification.', 401);
    }

    await connectDB();

    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone, name });
    } else if (name && !user.name) {
      user.name = name;
      await user.save();
    }

    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days
    const token = signJwt(
      { role: 'customer', userId: String(user._id), phone: user.phone, exp },
      env.jwtSecret
    );

    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
