export class ApiError extends Error {
    statusCode: number;
    errors: any[];

    constructor(statusCode: number, message: string, errors: any[] = []) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class ValidationError extends ApiError {
    constructor(message: string, errors: any[] = []) {
        super(400, message, errors);
    }
}

export class UnauthorizedError extends ApiError {
    constructor(message: string = 'Unauthorized') {
        super(401, message);
    }
}

export class ForbiddenError extends ApiError {
    constructor(message: string = 'Forbidden') {
        super(403, message);
    }
}

export class NotFoundError extends ApiError {
    constructor(message: string = 'Resource not found') {
        super(404, message);
    }
}

export class ConflictError extends ApiError {
    constructor(message: string = 'Resource already exists') {
        super(409, message);
    }
}
