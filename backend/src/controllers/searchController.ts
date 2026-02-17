import { Request, Response } from 'express';
import User from '../models/User';
import Class from '../models/Class';
import Subject from '../models/Subject';

interface PaginationQuery {
    page?: string;
    limit?: string;
    search?: string;
    role?: string;
}

/**
 * Paginated User Search
 * Handles 10,000+ records efficiently using MongoDB skip and limit
 */
export const searchUsers = async (req: Request, res: Response) => {
    try {
        const { page = '1', limit = '20', search = '', role } = req.query as PaginationQuery;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build search query
        const query: any = {};

        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        if (role) {
            query.role = role;
        }

        // Execute query with pagination
        const [users, total] = await Promise.all([
            User.find(query)
                .select('-password') // Exclude password
                .skip(skip)
                .limit(limitNum)
                .sort({ createdAt: -1 })
                .lean(), // Use lean() for better performance
            User.countDocuments(query),
        ]);

        res.json({
            data: users,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNextPage: pageNum < Math.ceil(total / limitNum),
                hasPrevPage: pageNum > 1,
            },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Paginated Class Search
 */
export const searchClasses = async (req: Request, res: Response) => {
    try {
        const { page = '1', limit = '20', search = '' } = req.query as PaginationQuery;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const query: any = {};

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const [classes, total] = await Promise.all([
            Class.find(query)
                .populate('classTeacher', 'firstName lastName')
                .populate('academicYear', 'name')
                .skip(skip)
                .limit(limitNum)
                .sort({ createdAt: -1 })
                .lean(),
            Class.countDocuments(query),
        ]);

        res.json({
            data: classes,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNextPage: pageNum < Math.ceil(total / limitNum),
                hasPrevPage: pageNum > 1,
            },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Paginated Subject Search
 */
export const searchSubjects = async (req: Request, res: Response) => {
    try {
        const { page = '1', limit = '20', search = '' } = req.query as PaginationQuery;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const query: any = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { code: { $regex: search, $options: 'i' } },
            ];
        }

        const [subjects, total] = await Promise.all([
            Subject.find(query)
                .skip(skip)
                .limit(limitNum)
                .sort({ name: 1 })
                .lean(),
            Subject.countDocuments(query),
        ]);

        res.json({
            data: subjects,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNextPage: pageNum < Math.ceil(total / limitNum),
                hasPrevPage: pageNum > 1,
            },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
