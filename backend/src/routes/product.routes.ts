import { Router } from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import {
  validateProductBody,
  validateProductUpdateBody,
  validateObjId,
} from '../middlewares/validate';
import { auth } from '../middlewares/auth';

const router = Router();

router.get('/product', getProducts);
router.post('/product', auth, validateProductBody, createProduct);
router.patch('/product/:productId', auth, validateObjId, validateProductUpdateBody, updateProduct);
router.delete('/product/:productId', auth, validateObjId, deleteProduct);

export default router;
