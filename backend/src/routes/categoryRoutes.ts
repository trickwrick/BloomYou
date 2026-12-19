import { Router } from 'express';
import { getCategories } from '../controllers/productController';

const router = Router();

router.get('/', getCategories);

export default router;
