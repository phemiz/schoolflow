import { Request, Response, NextFunction } from 'express';

interface CustomError extends Error {
    statusCode?: number;
    errors?: any[];
}

export const errorHandler = (
    err: CustomError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Log error for debugging
    console.error(`[ERROR] ${statusCode} - ${message}`);
    console.error(err.stack);

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        ...(err.errors && { errors: err.errors }),
    });
};

export const notFound = (req: Request, res: Response, next: NextFunction) => {
    const error: CustomError = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};
