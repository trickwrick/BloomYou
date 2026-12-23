import { Request, Response, NextFunction } from 'express';
import { connectDB } from '../config/db';
import { Coupon } from '../models/Coupon';
import { AppError } from '../middleware/errorHandler';

export async function getPublicCoupons(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const count = await Coupon.countDocuments({});
    if (count === 0) {
      await Coupon.create({
        code: 'BLOOM100',
        discountAmount: 100,
        minOrderAmount: 2500,
        active: true,
      });
    }
    const coupons = await Coupon.find({ active: true })
      .sort({ minOrderAmount: 1 })
      .select('code discountAmount minOrderAmount')
      .lean();
    res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
}

export async function validateCoupon(
  req: Request<unknown, unknown, { code?: string; subtotal?: number }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const code = String(req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);

    if (!code) {
      throw new AppError('Please enter a coupon code.', 400);
    }

    // Ensure default BLOOM100 coupon exists if none created yet
    if (code === 'BLOOM100') {
      const exists = await Coupon.findOne({ code: 'BLOOM100' });
      if (!exists) {
        await Coupon.create({
          code: 'BLOOM100',
          discountAmount: 100,
          minOrderAmount: 2500,
          active: true,
        });
      }
    }

    const coupon = await Coupon.findOne({ code, active: true }).lean();
    if (!coupon) {
      throw new AppError('Invalid or inactive coupon code.', 404);
    }

    if (subtotal < coupon.minOrderAmount) {
      throw new AppError(
        `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
        400
      );
    }

    res.status(200).json({
      success: true,
      data: {
        code: coupon.code,
        discountAmount: coupon.discountAmount,
        minOrderAmount: coupon.minOrderAmount,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminCoupons(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
}

export async function createAdminCoupon(
  req: Request<
    unknown,
    unknown,
    { code?: string; discountAmount?: number; minOrderAmount?: number; active?: boolean }
  >,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const { code, discountAmount, minOrderAmount = 0, active = true } = req.body;
    if (!code || !discountAmount) {
      throw new AppError('Coupon code and discount amount are required.', 400);
    }
    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      discountAmount: Number(discountAmount),
      minOrderAmount: Number(minOrderAmount),
      active: Boolean(active),
    });
    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminCoupon(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!coupon) throw new AppError('Coupon not found.', 404);
    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminCoupon(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const coupon = await Coupon.findByIdAndDelete(req.params.id).lean();
    if (!coupon) throw new AppError('Coupon not found.', 404);
    res.status(200).json({ success: true, message: 'Coupon deleted.' });
  } catch (error) {
    next(error);
  }
}
