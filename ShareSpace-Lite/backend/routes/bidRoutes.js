import express from 'express';
import { getItemBids } from '../controllers/bidController.js';

const router = express.Router();

router.route('/:itemId').get(getItemBids);

export default router;
