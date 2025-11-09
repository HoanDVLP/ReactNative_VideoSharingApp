/**
 * Comment Routes
 */

import express from 'express';
import {
    getVideoComments,
    createComment,
    updateComment,
    deleteComment,
    likeComment,
} from '../controllers/commentController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Get comments for a video
router.get('/video/:videoId', getVideoComments);

// Create comment (protected)
router.post('/video/:videoId', authenticate, createComment);

// Update comment (protected)
router.put('/:id', authenticate, updateComment);

// Delete comment (protected)
router.delete('/:id', authenticate, deleteComment);

// Like comment (protected)
router.post('/:id/like', authenticate, likeComment);

export default router;
