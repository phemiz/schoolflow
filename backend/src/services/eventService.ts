import { inngest } from '../config/inngest';

export const triggerExamSubmission = async (studentId: string, examId: string, answers: Record<string, string>) => {
    await inngest.send({
        name: 'exam/submitted',
        data: {
            studentId,
            examId,
            answers,
        },
    });
};

export const triggerReportCardGeneration = async (studentId: string) => {
    await inngest.send({
        name: 'report-card/generate',
        data: {
            studentId,
        },
    });
};
