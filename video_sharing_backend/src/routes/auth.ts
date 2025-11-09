/**
 * Auth Routes
 * Authentication endpoints
 */

import { Router } from 'express';
import {
    register,
    login,
    refresh,
    getCurrentUser,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * POST /api/auth/register
 * Register new user
 */
router.post('/register', register);

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', login);

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', refresh);

/**
 * GET /api/auth/me
 * Get current user (requires authentication)
 */
router.get('/me', authenticate, getCurrentUser);

export default router;
