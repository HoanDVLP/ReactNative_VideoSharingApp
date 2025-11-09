/**
 * Auth Controller
 * Handle authentication logic
 */

import { Request, Response } from 'express';
import { User } from '../models/User';
import { hashPassword, comparePassword } from '../utils/password';
import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
} from '../utils/jwt';

/**
 * Register new user
 * POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, email, password, fullName } = req.body;

        // Validation
        if (!username || !email || !password || !fullName) {
            res.status(400).json({
                success: false,
                error: 'All fields are required',
            });
            return;
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }],
        });

        if (existingUser) {
            res.status(400).json({
                success: false,
                error: 'Username or email already exists',
            });
            return;
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
            fullName,
        });

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: (user._id as any).toString(),
            username: user.username,
        });

        const refreshToken = generateRefreshToken({
            userId: (user._id as any).toString(),
            username: user.username,
        });

        res.status(201).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    fullName: user.fullName,
                    avatar: user.avatar,
                },
                accessToken,
                refreshToken,
            },
            message: 'User registered successfully',
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to register user',
        });
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            res.status(400).json({
                success: false,
                error: 'Username and password are required',
            });
            return;
        }

        // Find user (can login with username or email)
        const user = await User.findOne({
            $or: [{ username }, { email: username }],
        });

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid credentials',
            });
            return;
        }

        // Check password
        const isPasswordValid = await comparePassword(password, user.password);

        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                error: 'Invalid credentials',
            });
            return;
        }

        // Generate tokens
        const accessToken = generateAccessToken({
            userId: (user._id as any).toString(),
            username: user.username,
        });

        const refreshToken = generateRefreshToken({
            userId: (user._id as any).toString(),
            username: user.username,
        });

        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    bio: user.bio,
                    followersCount: user.followersCount,
                    followingCount: user.followingCount,
                    likesCount: user.likesCount,
                },
                accessToken,
                refreshToken,
            },
            message: 'Login successful',
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to login',
        });
    }
};

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export const refresh = async (req: Request, res: Response): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.status(400).json({
                success: false,
                error: 'Refresh token is required',
            });
            return;
        }

        // Verify refresh token
        const payload = verifyRefreshToken(refreshToken);

        // Generate new access token
        const accessToken = generateAccessToken({
            userId: payload.userId,
            username: payload.username,
        });

        res.json({
            success: true,
            data: {
                accessToken,
            },
            message: 'Token refreshed successfully',
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            error: 'Invalid or expired refresh token',
        });
    }
};

/**
 * Get current user info
 * GET /api/auth/me
 */
export const getCurrentUser = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        // User attached by auth middleware
        const userId = (req as any).user?.userId;

        if (!userId) {
            res.status(401).json({
                success: false,
                error: 'Not authenticated',
            });
            return;
        }

        const user = await User.findById(userId).select('-password');

        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    bio: user.bio,
                    website: user.website,
                    verified: user.verified,
                    followersCount: user.followersCount,
                    followingCount: user.followingCount,
                    likesCount: user.likesCount,
                },
            },
        });
    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get user info',
        });
    }
};
