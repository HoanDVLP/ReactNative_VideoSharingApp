/**
 * JWT Utilities
 * Generate and verify JWT tokens
 */

import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
    userId: string;
    username: string;
}

/**
 * Generate access token
 */
export const generateAccessToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
    });
};

/**
 * Generate refresh token
 */
export const generateRefreshToken = (payload: JwtPayload): string => {
    return jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
    });
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token: string): JwtPayload => {
    try {
        return jwt.verify(token, config.jwt.secret) as JwtPayload;
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): JwtPayload => {
    try {
        return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};
