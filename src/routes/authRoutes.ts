import express from 'express';
import { registerUser, authUser, getProfile, refreshToken, logout } from '../controllers/authController';
import protect from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', authUser);
router.post('/refresh', refreshToken);
router.post('/logout', logout);
router.get('/me', protect, getProfile);

export default router;
