import express from 'express';
import { getUserProfile, updateUserProfile, rateUser } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.post('/:id/rating', protect, rateUser);

export default router;
