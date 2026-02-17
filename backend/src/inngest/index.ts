import { serve } from 'inngest/express';
import { inngest } from '../config/inngest';
import { generateTimeTable, generateExam, handleExamSubmission, generateReportCard } from '../inngest/functions';

const inngestHandler = serve({
    client: inngest,
    functions: [generateTimeTable, generateExam, handleExamSubmission, generateReportCard],
});

export default inngestHandler;
