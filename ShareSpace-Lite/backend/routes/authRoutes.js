import express from 'express';
import { registerUser, authUser, forgotPassword, resetPassword, verifyOtp } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.put('/reset-password', resetPassword);

export default router;
