// Routes entry point
import { Router } from 'express';
import authRoutes from './authRoutes';
import aiRoutes from './aiRoutes';
import searchRoutes from './searchRoutes';
import dashboardRoutes from './dashboardRoutes';
import academicRoutes from './academicRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/ai', aiRoutes);
router.use('/search', searchRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/academic', academicRoutes);

export default router;
