import { serve } from 'inngest/express';
import { inngest } from '../config/inngest';
import { processExamSubmission, generateReportCard } from '../inngest/functions'; // Assuming functions.ts is in src/inngest
import { Router } from 'express';

const router = Router();

// Inngest Serve handler
router.use('/api/inngest', serve({ client: inngest, functions: [processExamSubmission, generateReportCard] }));

export default router;
