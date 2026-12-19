import { Request, Response, NextFunction } from 'express';
import { connectDB } from '../config/db';
import { Category } from '../models/Category';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';

function toSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function getAdminCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();

    const [categories, counts] = await Promise.all([
      Category.find({}).sort({ name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map<string, number>();
    for (const c of counts) {
      if (c._id) countMap.set(c._id, c.count);
    }

    const merged = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.name) || 0,
    }));

    res.status(200).json({
      success: true,
      data: merged,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminCategory(
  req: Request<unknown, unknown, { name?: string; description?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const { name, description = '' } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new AppError('Category name is required.', 400);
    }

    const category = await Category.create({
      name: name.trim(),
      slug: toSlug(name),
      description: typeof description === 'string' ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminCategory(
  req: Request<{ id: string }, unknown, { name?: string; description?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const existing = await Category.findById(req.params.id);
    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const oldName = existing.name;
    const { name, description } = req.body;

    if (typeof name === 'string' && name.trim()) {
      existing.name = name.trim();
      existing.slug = toSlug(name);
    }
    if (typeof description === 'string') {
      existing.description = description.trim();
    }

    await existing.save();

    if (oldName !== existing.name) {
      await Product.updateMany(
        { category: oldName },
        { $set: { category: existing.name } }
      );
    }

    res.status(200).json({
      success: true,
      data: existing,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminCategory(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const existing = await Category.findById(req.params.id);
    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const usedCount = await Product.countDocuments({ category: existing.name });
    if (usedCount > 0) {
      throw new AppError(
        `Cannot delete category "${existing.name}" because ${usedCount} product(s) belong to it.`,
        409
      );
    }

    await existing.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Category deleted.',
    });
  } catch (error) {
    next(error);
  }
}
