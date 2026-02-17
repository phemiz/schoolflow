import { Router } from 'express';
import { triggerReportCards, getClasses, createClass, getSubjects } from '../controllers/academicController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { UserRole } from '../models/User';

const router = Router();

// Classes
router.get('/classes', protect, getClasses);
router.post('/classes', protect, authorize(UserRole.ADMIN), createClass);

// Subjects
router.get('/subjects', protect, getSubjects);

// Report Cards
router.post('/report-cards/generate', protect, authorize(UserRole.ADMIN), triggerReportCards);

export default router;
