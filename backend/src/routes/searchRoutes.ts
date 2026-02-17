import { Router } from 'express';
import { searchUsers, searchClasses, searchSubjects } from '../controllers/searchController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { UserRole } from '../models/User';

const router = Router();

// Global search endpoints - Admin only
router.get('/users', protect, authorize(UserRole.ADMIN), searchUsers);
router.get('/classes', protect, authorize(UserRole.ADMIN, UserRole.TEACHER), searchClasses);
router.get('/subjects', protect, authorize(UserRole.ADMIN, UserRole.TEACHER), searchSubjects);

export default router;
