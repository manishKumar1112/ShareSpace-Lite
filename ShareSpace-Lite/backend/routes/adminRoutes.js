import express from 'express';
import { getPendingPayouts, markSellerPaid, sendAdminOtp, verifyAdminOtp } from '../controllers/adminController.js';

const router = express.Router();

router.route('/payouts').get(getPendingPayouts);
router.route('/payouts/:id').put(markSellerPaid);

router.post('/send-otp', sendAdminOtp);
router.post('/verify-otp', verifyAdminOtp);

export default router;
