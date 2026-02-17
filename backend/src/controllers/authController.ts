import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User, { UserRole } from '../models/User';
import AuditLog, { AuditAction } from '../models/AuditLog';

// Validation Schemas
const registerSchema = z.object({
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.nativeEnum(UserRole),
    metadata: z.record(z.any()).optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const generateToken = (id: string): string => {
    return jwt.sign({ id }, process.env.JWT_SECRET as string, {
        expiresIn: '30d',
    });
};

const setTokenCookie = (res: Response, token: string) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
};

export const register = async (req: Request, res: Response) => {
    try {
        const validatedData = registerSchema.parse(req.body);

        const userExists = await User.findOne({ email: validatedData.email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create(validatedData);

        // Create Audit Log
        await AuditLog.create({
            user: user._id,
            action: AuditAction.CREATE,
            resource: 'User',
            resourceId: user._id,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
        });

        const token = generateToken(user._id as string);
        setTokenCookie(res, token);

        res.status(201).json({
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ errors: error.errors });
        }
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const user = await User.findOne({ email });

        if (user && (await user.comparePassword(password))) {
            // Create Audit Log
            await AuditLog.create({
                user: user._id,
                action: AuditAction.LOGIN,
                resource: 'User',
                resourceId: user._id,
                ipAddress: req.ip,
                userAgent: req.get('user-agent'),
            });

            const token = generateToken(user._id as string);
            setTokenCookie(res, token);

            res.json({
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ errors: error.errors });
        }
        res.status(500).json({ message: error.message });
    }
};

export const logout = async (req: Request, res: Response) => {
    if (req.user) {
        await AuditLog.create({
            user: req.user._id,
            action: AuditAction.LOGOUT,
            resource: 'User',
            resourceId: req.user._id,
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
        });
    }

    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ message: 'Logged out successfully' });
};

export const getMe = async (req: Request, res: Response) => {
    const user = await User.findById(req.user?._id).select('-password');
    res.json(user);
};
