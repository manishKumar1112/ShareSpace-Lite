import express from 'express';
import { getMessages, getUserConversations } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/conversations').get(protect, getUserConversations);
router.route('/:itemId/:otherUserId').get(protect, getMessages);

export default router;
