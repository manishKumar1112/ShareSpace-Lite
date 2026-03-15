import express from 'express';
import { getConfigByKey, updateConfigByKey } from '../controllers/configController.js';

const router = express.Router();

router.get('/:key', getConfigByKey);
router.put('/:key', updateConfigByKey);

export default router;
