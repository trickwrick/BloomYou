import { Router } from 'express';
import { createOrder, getMyOrders } from '../controllers/orderController';
import { requireCustomer } from '../middleware/authMiddleware';

const router = Router();

router.use(requireCustomer);
router.post('/', createOrder);
router.get('/my', getMyOrders);

export default router;
