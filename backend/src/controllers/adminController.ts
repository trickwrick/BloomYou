import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { connectDB } from '../config/db';
import { Product } from '../models/Product';
import { Category } from '../models/Category';
import { AppError } from '../middleware/errorHandler';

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

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function adminLogin(
  req: Request<unknown, unknown, { email?: string; password?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!env.jwtSecret || !env.adminEmail || !env.adminPassword) {
      throw new AppError(
        'Admin authentication is not configured on the server.',
        503
      );
    }

    const { email, password } = req.body;
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      throw new AppError('Email and password are required.', 400);
    }

    const emailMatch = safeEqual(
      email.trim().toLowerCase(),
      env.adminEmail.trim().toLowerCase()
    );
    const passwordMatch = safeEqual(password, env.adminPassword);

    if (!emailMatch || !passwordMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24; // 24h
    const token = signJwt({ role: 'admin', email: env.adminEmail, exp }, env.jwtSecret);

    res.status(200).json({
      success: true,
      data: {
        token,
        expiresAt: new Date(exp * 1000).toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getAdminMe(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: { role: 'admin' },
  });
}

export async function getAdminStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();

    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      lowStockProducts,
      distinctProductCategories,
      savedCategoriesCount,
      categoryBreakdown,
      recentProducts,
    ] = await Promise.all([
      Product.countDocuments({}),
      Product.countDocuments({ active: true }),
      Product.countDocuments({ active: false }),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Product.distinct('category'),
      Category.countDocuments({}),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Product.find({})
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('name sku category price stock active updatedAt images')
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        inactiveProducts,
        lowStockProducts,
        totalCategories: Math.max(savedCategoriesCount, distinctProductCategories.length),
        categoryBreakdown,
        recentProducts,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();

    const {
      search,
      category,
      status = 'all',
      page = '1',
      limit = '10',
    } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof category === 'string' && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    if (status === 'active') {
      filter.active = true;
    } else if (status === 'inactive') {
      filter.active = false;
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { category: regex }];
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadAdminImage(
  req: Request<unknown, unknown, { filename?: string; dataUrl?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { filename = 'image.jpg', dataUrl } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string') {
      throw new AppError('Image dataUrl is required.', 400);
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
    if (!match) {
      throw new AppError('Only PNG, JPG, and WEBP images are supported.', 400);
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.length > 5 * 1024 * 1024) {
      throw new AppError('Image size must be 5MB or less.', 400);
    }

    try {
      const uploadDir = path.resolve(process.cwd(), 'uploads');
      fs.mkdirSync(uploadDir, { recursive: true });

      const safeBase = path
        .basename(filename, path.extname(filename))
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 40);
      const outName = `${safeBase || 'candle'}-${Date.now()}.${ext}`;
      fs.writeFileSync(path.join(uploadDir, outName), buffer);

      const protocol = req.protocol;
      const host = req.get('host');
      const url = host ? `${protocol}://${host}/uploads/${outName}` : `/uploads/${outName}`;

      res.status(201).json({
        success: true,
        data: { url },
      });
    } catch {
      // Serverless/read-only filesystem fallback (e.g., Vercel)
      res.status(201).json({
        success: true,
        data: { url: dataUrl },
      });
    }
  } catch (error) {
    next(error);
  }
}
