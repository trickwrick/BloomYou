import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();

    const {
      search,
      category,
      sort = 'featured',
      page = '1',
      limit = '24',
      featured,
      bestseller,
    } = req.query;

    const filter: Record<string, unknown> = { active: true };

    if (typeof category === 'string' && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (bestseller === 'true') {
      filter.bestseller = true;
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { fragrance: regex },
        { category: regex },
      ];
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: 1 };
    if (sort === 'price-asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price-desc') {
      sortOption = { price: -1 };
    } else if (sort === 'newest') {
      sortOption = { createdAt: -1 };
    } else {
      sortOption = { featured: -1, bestseller: -1, createdAt: 1 };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getFeaturedProducts(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const products = await Product.find({
      active: true,
      $or: [{ featured: true }, { bestseller: true }],
    })
      .sort({ bestseller: -1, featured: -1, createdAt: 1 })
      .limit(8)
      .lean();

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const product = await Product.findOne({ slug, active: true }).lean();

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const id = String(req.params.id || '').trim();

    const product = mongoose.Types.ObjectId.isValid(id)
      ? await Product.findOne({ _id: id, active: true }).lean()
      : await Product.findOne({ slug: id.toLowerCase(), active: true }).lean();

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const categories = await Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { name: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const product = await Product.create(req.body);
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const id = String(req.params.id || '').trim();
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { slug: id.toLowerCase() };

    const product = await Product.findOneAndUpdate(query, req.body, {
      new: true,
      runValidators: true,
    }).lean();

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const id = String(req.params.id || '').trim();
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { slug: id.toLowerCase() };

    const product = await Product.findOneAndDelete(query).lean();

    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted.',
    });
  } catch (error) {
    next(error);
  }
}
