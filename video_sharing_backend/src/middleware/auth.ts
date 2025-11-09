/**
 * Auth Middleware
 * Verify JWT token và authenticate requests
 */

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';

// Extend Express Request type
export interface AuthRequest extends Request {
    user?: {
        userId: string;
        username: string;
    };
}

/**
 * Middleware to verify JWT token
 */
export const authenticate = (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
): void => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'No token provided',
            });
            return;
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const payload = verifyAccessToken(token);

        // Attach user to request
        req.user = {
            userId: payload.userId,
            username: payload.username,
        };

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Invalid or expired token',
        });
    }
};

/**
 * Optional authentication - không require token
 * Nhưng nếu có token thì sẽ verify và attach user
 */
export const optionalAuth = (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
): void => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const payload = verifyAccessToken(token);

            req.user = {
                userId: payload.userId,
                username: payload.username,
            };
        }

        next();
    } catch (error) {
        // Không throw error, chỉ skip authentication
        next();
    }
};
