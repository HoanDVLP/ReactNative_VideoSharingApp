/**
 * User Routes
 */

import express from 'express';
import {
    getUserById,
    updateProfile,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    searchUsers,
} from '../controllers/userController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = express.Router();

// Search users (optional auth to check follow status)
router.get('/search', optionalAuth, searchUsers);

// Get current user's followers
router.get('/me/followers', authenticate, (req, res) => {
    req.params.id = (req as any).userId;
    getFollowers(req, res);
});

// Get current user's following
router.get('/me/following', authenticate, (req, res) => {
    req.params.id = (req as any).userId;
    getFollowing(req, res);
});

// Get user by ID (optional auth to check if following)
router.get('/:id', optionalAuth, getUserById);

// Update user profile (protected)
router.put('/:id', authenticate, updateProfile);

// Follow user (protected)
router.post('/:id/follow', authenticate, followUser);

// Unfollow user (protected)
router.delete('/:id/follow', authenticate, unfollowUser);

// Get user followers (optional auth to check follow status)
router.get('/:id/followers', optionalAuth, getFollowers);

// Get user following (optional auth to check follow status)
router.get('/:id/following', optionalAuth, getFollowing);

export default router;
