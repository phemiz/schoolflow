import { Router } from 'express';
import { createTimetable, createExamQuestions } from '../controllers/aiController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { UserRole } from '../models/User';

const router = Router();

// Only Admins or Teachers can generate content
router.post('/generate-timetable', protect, authorize(UserRole.ADMIN, UserRole.TEACHER), createTimetable);
router.post('/generate-exam-questions', protect, authorize(UserRole.ADMIN, UserRole.TEACHER), createExamQuestions);

export default router;
