import { Request, Response, NextFunction } from 'express';
import AuditLog, { AuditAction } from '../models/AuditLog';

/**
 * Activity Logger Middleware
 * Intercepts all write operations (POST, PUT, DELETE) and logs to AuditLog
 */
export const activityLogger = async (req: Request, res: Response, next: NextFunction) => {
    // Only log write operations
    const writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

    if (!writeMethods.includes(req.method)) {
        return next();
    }

    // Store original send function
    const originalSend = res.send;

    // Override send to capture response
    res.send = function (data: any): Response {
        // Only log successful operations (2xx status codes)
        if (res.statusCode >= 200 && res.statusCode < 300) {
            // Run logging asynchronously to not block response
            setImmediate(async () => {
                try {
                    if (!req.user) {
                        console.warn('Activity log skipped: No authenticated user');
                        return;
                    }

                    // Determine action type
                    let action: AuditAction;
                    switch (req.method) {
                        case 'POST':
                            action = AuditAction.CREATE;
                            break;
                        case 'PUT':
                        case 'PATCH':
                            action = AuditAction.UPDATE;
                            break;
                        case 'DELETE':
                            action = AuditAction.DELETE;
                            break;
                        default:
                            action = AuditAction.UPDATE;
                    }

                    // Extract resource from path (e.g., /api/v1/users/123 -> users)
                    const pathParts = req.path.split('/').filter(Boolean);
                    const resource = pathParts[pathParts.length - 2] || pathParts[pathParts.length - 1] || 'unknown';

                    // Extract resource ID if present
                    const resourceId = pathParts[pathParts.length - 1];

                    // Prepare changes object
                    const changes: Record<string, any> = {};

                    // For updates, capture what changed
                    if (req.method === 'PUT' || req.method === 'PATCH') {
                        changes.before = req.body; // In production, fetch old state from DB
                        changes.after = req.body;
                    } else if (req.method === 'POST') {
                        changes.created = req.body;
                    } else if (req.method === 'DELETE') {
                        changes.deleted = { id: resourceId };
                    }

                    // Create audit log entry
                    await AuditLog.create({
                        user: req.user._id,
                        action,
                        resource: resource.charAt(0).toUpperCase() + resource.slice(1), // Capitalize
                        resourceId: resourceId && resourceId.match(/^[0-9a-fA-F]{24}$/) ? resourceId : undefined,
                        changes,
                        ipAddress: req.ip || req.socket.remoteAddress,
                        userAgent: req.get('user-agent'),
                    });

                    console.log(`✓ Activity logged: ${action} on ${resource} by user ${req.user._id}`);
                } catch (error) {
                    console.error('Failed to log activity:', error);
                    // Don't throw - logging failure shouldn't break the request
                }
            });
        }

        // Call original send
        return originalSend.call(this, data);
    };

    next();
};

/**
 * Manual activity logger for custom events
 */
export const logActivity = async (
    userId: string,
    action: AuditAction,
    resource: string,
    resourceId?: string,
    changes?: Record<string, any>,
    req?: Request
) => {
    try {
        await AuditLog.create({
            user: userId,
            action,
            resource,
            resourceId,
            changes,
            ipAddress: req?.ip || req?.socket.remoteAddress,
            userAgent: req?.get('user-agent'),
        });
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
};
