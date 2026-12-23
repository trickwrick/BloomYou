import { Request, Response, NextFunction } from 'express';
import { connectDB } from '../config/db';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';
import { CustomerRequest } from '../middleware/authMiddleware';

export async function createOrder(
  req: CustomerRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const customer = req.customer;
    if (!customer) {
      throw new AppError('Authentication required.', 401);
    }

    const {
      shippingAddress,
      items,
      paymentMethod = 'COD',
      couponCode,
      discountAmount = 0,
    } = req.body as {
      paymentMethod?: 'COD' | 'UPI';
      couponCode?: string;
      discountAmount?: number;
      shippingAddress?: {
        fullName?: string;
        email?: string;
        address?: string;
        city?: string;
        postalCode?: string;
      };
      items?: Array<{
        productId: string;
        name: string;
        image: string;
        price: number;
        size: string;
        giftPackaging: string;
        giftNote?: string;
        quantity: number;
      }>;
    };

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.postalCode
    ) {
      throw new AppError('Complete shipping address is required.', 400);
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError('Your bag is empty.', 400);
    }

    const itemsSubtotal = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );
    const shippingCharge = itemsSubtotal < 1000 ? 70 : 0;
    const safeDiscount = Math.max(0, Number(discountAmount || 0));
    const finalTotal = Math.max(0, itemsSubtotal + shippingCharge - safeDiscount);

    const orderNumber = `BY-${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      userId: customer.userId,
      phone: customer.phone,
      shippingAddress,
      items,
      subtotal: finalTotal,
      shippingCharge,
      discountAmount: safeDiscount,
      couponCode: couponCode?.trim().toUpperCase() || undefined,
      paymentMethod: paymentMethod === 'UPI' ? 'UPI' : 'COD',
      status: 'Pending',
    });

    // Best-effort stock decrement for matching slugs
    for (const item of items) {
      await Product.findOneAndUpdate(
        { slug: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
    }

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyOrders(
  req: CustomerRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const customer = req.customer;
    if (!customer) {
      throw new AppError('Authentication required.', 401);
    }

    const orders = await Order.find({ userId: customer.userId })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrders(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(50).lean();
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminOrderStatus(
  req: Request<{ id: string }, unknown, { status?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await connectDB();
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!status || !allowed.includes(status)) {
      throw new AppError('Invalid order status.', 400);
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();

    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}
