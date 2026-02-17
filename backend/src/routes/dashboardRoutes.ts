import { Router } from 'express';
import { getDashboardStats, getAuditLogs } from '../controllers/dashboardController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { UserRole } from '../models/User';

const router = Router();

router.get('/stats', protect, getDashboardStats);
router.get('/audit-logs', protect, authorize(UserRole.ADMIN), getAuditLogs);

export default router;
