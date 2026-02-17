import { Request, Response } from 'express';
import { inngest } from '../config/inngest';
import Class from '../models/Class';
import AcademicYear from '../models/AcademicYear';
import Subject from '../models/Subject';
import { z } from 'zod';

const reportCardSchema = z.object({
    classId: z.string(),
    academicYearId: z.string(),
});

/**
 * Trigger background report card generation
 */
export const triggerReportCards = async (req: Request, res: Response) => {
    try {
        const validatedData = reportCardSchema.parse(req.body);

        await inngest.send({
            name: 'report-card/generate',
            data: {
                classId: validatedData.classId,
                academicYearId: validatedData.academicYearId,
            },
        });

        res.json({ success: true, message: 'Report card generation started in background' });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ errors: error.errors });
        }
        res.status(500).json({ message: 'Failed to start report card generation', error: error.message });
    }
};

/**
 * CRUD for Classes (Placeholder for basic functionality)
 */
export const getClasses = async (req: Request, res: Response) => {
    try {
        const classes = await Class.find().populate('classTeacher', 'firstName lastName');
        res.json(classes);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createClass = async (req: Request, res: Response) => {
    try {
        const newClass = await Class.create(req.body);
        res.status(201).json(newClass);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

/**
 * CRUD for Subjects
 */
export const getSubjects = async (req: Request, res: Response) => {
    try {
        const subjects = await Subject.find();
        res.json(subjects);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
