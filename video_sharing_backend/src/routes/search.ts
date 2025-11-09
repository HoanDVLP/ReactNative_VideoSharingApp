/**
 * Search Routes
 * API routes for searching users, videos, hashtags
 */

import { Router } from 'express';
import { Video } from '../models/Video';
import { User } from '../models/User';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @route   GET /api/search/videos
 * @desc    Search videos by title, description, hashtags
 * @access  Private
 */
router.get('/videos', authenticate, async (req, res) => {
    try {
        const { q, page = 1, limit = 20 } = req.query;

        if (!q || typeof q !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Search query is required',
            });
        }

        const query = q.trim();
        const skip = (Number(page) - 1) * Number(limit);

        // Search in title, description, and hashtags
        const searchQuery = {
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } },
                { hashtags: { $in: [new RegExp(query, 'i')] } },
            ],
        };

        const [videos, total] = await Promise.all([
            Video.find(searchQuery)
                .populate('userId', 'username fullName avatar verified')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
                .lean(),
            Video.countDocuments(searchQuery),
        ]);

        // Format videos to match frontend types
        const formattedVideos = videos.map((video: any) => ({
            id: video._id.toString(),
            title: video.title,
            description: video.caption || video.description,
            thumbnailUrl: video.thumbnailUrl,
            videoUrl: video.videoUrl,
            hashtags: video.hashtags || [],
            duration: video.duration || 0,
            likesCount: video.likesCount || 0,
            commentsCount: video.commentsCount || 0,
            sharesCount: video.sharesCount || 0,
            viewsCount: video.viewsCount || 0,
            isLive: video.isLive || false,
            user: {
                id: video.userId._id.toString(),
                username: video.userId.username,
                fullName: video.userId.fullName,
                avatar: video.userId.avatar,
                verified: video.userId.verified || false,
            },
            createdAt: video.createdAt,
        }));

        res.json({
            success: true,
            data: {
                videos: formattedVideos,
                total,
                page: Number(page),
                limit: Number(limit),
                hasMore: skip + videos.length < total,
            },
        });
    } catch (error) {
        console.error('Search videos error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to search videos',
        });
    }
});

/**
 * @route   GET /api/search/users
 * @desc    Search users by username, fullName, bio
 * @access  Private
 */
router.get('/users', authenticate, async (req, res) => {
    try {
        const { q, page = 1, limit = 20 } = req.query;

        if (!q || typeof q !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Search query is required',
            });
        }

        const query = q.trim();
        const skip = (Number(page) - 1) * Number(limit);

        // Search in username, fullName, bio
        const searchQuery = {
            $or: [
                { username: { $regex: query, $options: 'i' } },
                { fullName: { $regex: query, $options: 'i' } },
                { bio: { $regex: query, $options: 'i' } },
            ],
        };

        const [users, total] = await Promise.all([
            User.find(searchQuery)
                .select(
                    'username fullName avatar bio verified followers following',
                )
                .sort({ followers: -1 })
                .skip(skip)
                .limit(Number(limit))
                .lean(),
            User.countDocuments(searchQuery),
        ]);

        res.json({
            success: true,
            data: {
                users,
                total,
                page: Number(page),
                limit: Number(limit),
                hasMore: skip + users.length < total,
            },
        });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to search users',
        });
    }
});

/**
 * @route   GET /api/search/hashtags
 * @desc    Search and get popular hashtags
 * @access  Private
 */
router.get('/hashtags', authenticate, async (req, res) => {
    try {
        const { q, limit = 20 } = req.query;

        // Aggregate hashtags from all videos
        const pipeline: any[] = [
            { $unwind: '$hashtags' },
            {
                $group: {
                    _id: '$hashtags',
                    count: { $sum: 1 },
                    videos: { $sum: '$views' },
                },
            },
        ];

        // If search query provided, filter hashtags
        if (q && typeof q === 'string') {
            const query = q.trim();
            pipeline.push({
                $match: {
                    _id: { $regex: query, $options: 'i' },
                },
            });
        }

        pipeline.push(
            { $sort: { count: -1 } },
            { $limit: Number(limit) },
            {
                $project: {
                    hashtag: '$_id',
                    videoCount: '$count',
                    totalViews: '$videos',
                    _id: 0,
                },
            },
        );

        const hashtags = await Video.aggregate(pipeline);

        res.json({
            success: true,
            data: {
                hashtags,
                total: hashtags.length,
            },
        });
    } catch (error) {
        console.error('Search hashtags error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to search hashtags',
        });
    }
});

export default router;
