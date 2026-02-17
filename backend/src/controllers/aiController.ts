import { Request, Response } from 'express';
import { generateTimetable, generateExamQuestions } from '../services/geminiService';
import { z } from 'zod';

const timetableSchema = z.object({
    classId: z.string(),
    academicYearId: z.string(),
    subjects: z.array(z.string()).min(1),
    timeSlots: z.array(z.string()).min(1),
    daysOfWeek: z.array(z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
});

const examSchema = z.object({
    topic: z.string(),
    subject: z.string(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']),
});

import { inngest } from '../config/inngest';

export const createTimetable = async (req: Request, res: Response) => {
    try {
        const validatedData = timetableSchema.parse(req.body);

        // Trigger Inngest event
        await inngest.send({
            name: 'generate/timetable',
            data: {
                classId: validatedData.classId,
                academicYearId: validatedData.academicYearId,
                settings: {
                    startTime: validatedData.timeSlots[0].split('-')[0], // Extract start time from first slot
                    endTime: validatedData.timeSlots[validatedData.timeSlots.length - 1].split('-')[1], // Extract end time from last slot
                    periods: validatedData.timeSlots.length,
                }
            },
        });

        res.json({ success: true, message: 'Timetable generation started' });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ errors: error.errors });
        }
        res.status(500).json({
            message: 'Failed to start timetable generation',
            error: error.message,
        });
    }
};

export const createExamQuestions = async (req: Request, res: Response) => {
    try {
        const validatedData = examSchema.parse(req.body);
        const { examId, subjectName, count = 10 } = req.body; // Expecting these from UI

        if (!examId) {
            return res.status(400).json({ message: 'examId is required to generate questions' });
        }

        // Trigger Inngest event
        await inngest.send({
            name: 'exam/generate',
            data: {
                examId,
                topic: validatedData.topic,
                subjectName: subjectName || validatedData.subject,
                difficulty: validatedData.difficulty,
                count
            },
        });

        res.json({ success: true, message: 'Exam question generation started in background' });

    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ errors: error.errors });
        }
        res.status(500).json({
            message: 'Failed to generate exam questions',
            error: error.message,
        });
    }
};
