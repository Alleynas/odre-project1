// backend/routes/discountRoutes.js

import express from 'express';
import { createDiscount, getActiveDiscounts } from '../controller/discountController.js';

// FIXED IMPORT
import { protect, adminProtected as admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes
router.post('/admin/create', protect, admin, createDiscount);
router.get('/active', getActiveDiscounts); // For frontend

export default router;