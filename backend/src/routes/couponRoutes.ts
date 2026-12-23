import { Router } from 'express';
import { getPublicCoupons, validateCoupon } from '../controllers/couponController';

const router = Router();

router.get('/', getPublicCoupons);
router.post('/validate', validateCoupon);

export default router;
