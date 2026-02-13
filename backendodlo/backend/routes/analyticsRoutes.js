// backend/routes/analyticsRoutes.js
import express from 'express';
import { 
    getCountryRevenue, 
    getTopProducts, 
    getAIInsights,
    getMonthlyComparison 
} from '../controller/analyticsController.js';

// ✅ CORRECT IMPORT (according to your authMiddleware.js)
import { protect, adminProtected } from '../middleware/authMiddleware.js';
import { getChartData } from '../controller/analyticsController.js'

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(adminProtected);

// Analytics endpoints
router.get('/revenue', getCountryRevenue);
router.get('/top-products', getTopProducts);
router.get('/ai-insights', getAIInsights);
router.get('/monthly-comparison', getMonthlyComparison);
router.get('/chart-data', getChartData);

export default router;