/**
 * Video Routes
 */

import express from 'express';
import {
    getVideoFeed,
    getVideoById,
    createVideo,
    updateVideo,
    deleteVideo,
    likeVideo,
    unlikeVideo,
    saveVideo,
    unsaveVideo,
    getUserVideos,
    getLikedVideos,
    getSavedVideos,
    incrementView,
    getVideosByCategory,
    uploadVideo,
} from '../controllers/videoController';
import { authenticate, optionalAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// Get video feed (For You page) - optional auth to check likes/saves
router.get('/', optionalAuth, getVideoFeed);

// Get videos by category (must be before /:id)
router.get('/category/:category', optionalAuth, getVideosByCategory);

// Get user's videos (must be before /:id)
router.get('/user/:userId', getUserVideos);

// Get user's liked videos (must be before /:id)
router.get('/user/:userId/liked', getLikedVideos);

// Get user's saved videos (must be before /:id)
router.get('/user/:userId/saved', getSavedVideos);

// Get video by ID - optional auth
router.get('/:id', optionalAuth, getVideoById);

// Create video (protected)
router.post('/', authenticate, createVideo);

// Upload video/image with file (real upload - protected)
router.post('/upload', authenticate, upload.single('media'), uploadVideo);

// Update video (protected)
router.put('/:id', authenticate, updateVideo);

// Delete video (protected)
router.delete('/:id', authenticate, deleteVideo);

// Like video (protected)
router.post('/:id/like', authenticate, likeVideo);

// Unlike video (protected)
router.delete('/:id/like', authenticate, unlikeVideo);

// Save video (protected)
router.post('/:id/save', authenticate, saveVideo);

// Unsave video (protected)
router.delete('/:id/save', authenticate, unsaveVideo);

// Increment view count
router.post('/:id/view', incrementView);

export default router;
