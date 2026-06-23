import { Router } from 'express';
import {
  login,
  register,
  getCurrentUser,
  refreshAccessToken,
  logout,
} from '../controllers/auth.controller';
import { validateAuthBody, validateRegisterBody } from '../middlewares/validate';
import { auth } from '../middlewares/auth';

const router = Router();

router.post('/auth/login', validateAuthBody, login);
router.post('/auth/register', validateRegisterBody, register);
router.get('/auth/token', refreshAccessToken);
router.get('/auth/logout', logout);
router.get('/auth/user', auth, getCurrentUser);

export default router;
