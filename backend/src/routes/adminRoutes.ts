import { Router } from 'express';
import {
  adminLogin,
  getAdminMe,
  getAdminProducts,
  getAdminStats,
  uploadAdminImage,
} from '../controllers/adminController';
import {
  getAdminOrders,
  updateAdminOrderStatus,
} from '../controllers/orderController';
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from '../controllers/categoryController';
import { requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', adminLogin);

// Protected Admin Routes
router.use(requireAdmin);
router.get('/me', getAdminMe);
router.get('/stats', getAdminStats);
router.get('/products', getAdminProducts);
router.post('/upload', uploadAdminImage);

router.get('/categories', getAdminCategories);
router.post('/categories', createAdminCategory);
router.put('/categories/:id', updateAdminCategory);
router.delete('/categories/:id', deleteAdminCategory);

router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateAdminOrderStatus);

export default router;
