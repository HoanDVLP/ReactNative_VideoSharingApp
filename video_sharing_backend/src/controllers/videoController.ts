/**
 * Video Controller
 * Handle video-related operations
 */

import { Request, Response } from 'express';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import { Save } from '../models/Save';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';

/**
 * Get video feed (For You page)
 */
export const getVideoFeed = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const currentUserId = (req as AuthRequest).user?.userId;

        const videos = await Video.find()
            .populate('userId', 'username fullName avatar verified')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Video.countDocuments();

        // Check if user liked/saved each video
        const videosWithStatus = await Promise.all(
            videos.map(async (video: any) => {
                let isLiked = false;
                let isSaved = false;

                if (currentUserId) {
                    const like = await Like.findOne({
                        userId: currentUserId,
                        videoId: video._id,
                    });
                    const save = await Save.findOne({
                        user: currentUserId,
                        video: video._id,
                    });
                    isLiked = !!like;
                    isSaved = !!save;
                }

                return {
                    id: video._id,
                    title: video.title,
                    description: video.caption,
                    thumbnailUrl: video.thumbnailUrl,
                    videoUrl: video.videoUrl,
                    hashtags: video.hashtags,
                    duration: video.duration,
                    likesCount: video.likesCount,
                    commentsCount: video.commentsCount,
                    sharesCount: video.sharesCount,
                    viewsCount: video.viewsCount,
                    isLiked,
                    isSaved,
                    user: {
                        id: video.userId._id,
                        username: video.userId.username,
                        fullName: video.userId.fullName,
                        avatar: video.userId.avatar,
                        verified: video.userId.verified,
                    },
                    createdAt: video.createdAt,
                };
            }),
        );

        res.json({
            success: true,
            data: {
                videos: videosWithStatus,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get video feed error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get video by ID
 */
export const getVideoById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = (req as AuthRequest).user?.userId;

        const video = await Video.findById(id).populate(
            'user',
            'username fullName avatar verified',
        );

        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Check if user liked/saved this video
        let isLiked = false;
        let isSaved = false;

        if (currentUserId) {
            const like = await Like.findOne({
                userId: currentUserId,
                videoId: id,
            });
            const save = await Save.findOne({
                user: currentUserId,
                video: id,
            });
            isLiked = !!like;
            isSaved = !!save;
        }

        // Increment views
        await Video.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });

        res.json({
            success: true,
            data: {
                video: {
                    id: video._id,
                    videoUrl: video.videoUrl,
                    thumbnailUrl: video.thumbnailUrl,
                    caption: video.caption,
                    hashtags: video.hashtags,
                    duration: video.duration,
                    likesCount: video.likesCount,
                    commentsCount: video.commentsCount,
                    sharesCount: video.sharesCount,
                    viewsCount: video.viewsCount + 1,
                    isLiked,
                    isSaved,
                    user: {
                        id: (video.user as any)._id,
                        username: (video.user as any).username,
                        fullName: (video.user as any).fullName,
                        avatar: (video.user as any).avatar,
                        verified: (video.user as any).verified,
                    },
                    createdAt: video.createdAt,
                },
            },
        });
    } catch (error) {
        console.error('Get video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Create video (upload)
 */
export const createVideo = async (req: AuthRequest, res: Response) => {
    try {
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        const { videoUrl, thumbnailUrl, caption, hashtags, duration, title } =
            req.body;

        if (!videoUrl) {
            res.status(400).json({
                success: false,
                error: 'Video URL is required',
            });
            return;
        }

        // Use caption as title if title is not provided
        const videoTitle = title || caption || 'Untitled Video';

        const video = await Video.create({
            userId: currentUserId,
            title: videoTitle,
            videoUrl,
            thumbnailUrl: thumbnailUrl || videoUrl, // Use video URL as thumbnail if not provided
            caption,
            hashtags: hashtags || [],
            duration: duration || 0,
        });

        const populatedVideo = await Video.findById(video._id).populate(
            'userId',
            'username fullName avatar verified',
        );

        res.status(201).json({
            success: true,
            data: {
                video: {
                    id: populatedVideo!._id,
                    videoUrl: populatedVideo!.videoUrl,
                    thumbnailUrl: populatedVideo!.thumbnailUrl,
                    title: populatedVideo!.title,
                    caption: populatedVideo!.caption,
                    hashtags: populatedVideo!.hashtags,
                    duration: populatedVideo!.duration,
                    likesCount: populatedVideo!.likesCount,
                    commentsCount: populatedVideo!.commentsCount,
                    sharesCount: populatedVideo!.sharesCount,
                    viewsCount: populatedVideo!.viewsCount,
                    user: {
                        id: (populatedVideo!.userId as any)._id,
                        username: (populatedVideo!.userId as any).username,
                        fullName: (populatedVideo!.userId as any).fullName,
                        avatar: (populatedVideo!.userId as any).avatar,
                        verified: (populatedVideo!.userId as any).verified,
                    },
                    createdAt: populatedVideo!.createdAt,
                },
            },
        });
    } catch (error) {
        console.error('Create video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Upload video/image with file
 */
export const uploadVideo = async (req: AuthRequest, res: Response) => {
    try {
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        // Check if file was uploaded
        if (!req.file) {
            res.status(400).json({
                success: false,
                error: 'No file uploaded',
            });
            return;
        }

        const { title, caption, hashtags, duration } = req.body;

        if (!title) {
            res.status(400).json({
                success: false,
                error: 'Title is required',
            });
            return;
        }

        // Construct URL for uploaded file
        const baseUrl = process.env.BASE_URL || 'http://192.168.102.21:3000';
        const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

        // Determine if it's image or video based on mimetype
        const isImage = req.file.mimetype.startsWith('image/');
        const videoDuration = isImage ? 0 : parseInt(duration) || 1;

        const video = await Video.create({
            userId: currentUserId,
            title,
            videoUrl: fileUrl,
            thumbnailUrl: fileUrl, // Use same URL for thumbnail
            caption: caption || '',
            hashtags: hashtags ? JSON.parse(hashtags) : [],
            duration: videoDuration,
        });

        const populatedVideo = await Video.findById(video._id).populate(
            'userId',
            'username fullName avatar verified',
        );

        res.status(201).json({
            success: true,
            data: {
                video: {
                    id: populatedVideo!._id,
                    videoUrl: populatedVideo!.videoUrl,
                    thumbnailUrl: populatedVideo!.thumbnailUrl,
                    title: populatedVideo!.title,
                    caption: populatedVideo!.caption,
                    hashtags: populatedVideo!.hashtags,
                    duration: populatedVideo!.duration,
                    likesCount: populatedVideo!.likesCount,
                    commentsCount: populatedVideo!.commentsCount,
                    sharesCount: populatedVideo!.sharesCount,
                    viewsCount: populatedVideo!.viewsCount,
                    user: {
                        id: (populatedVideo!.userId as any)._id,
                        username: (populatedVideo!.userId as any).username,
                        fullName: (populatedVideo!.userId as any).fullName,
                        avatar: (populatedVideo!.userId as any).avatar,
                        verified: (populatedVideo!.userId as any).verified,
                    },
                    createdAt: populatedVideo!.createdAt,
                },
            },
        });
    } catch (error) {
        console.error('Upload video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Update video
 */
export const updateVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        const video = await Video.findById(id);

        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Check if user owns this video
        if (video.userId.toString() !== currentUserId) {
            res.status(403).json({
                success: false,
                error: 'You can only update your own videos',
            });
            return;
        }

        const { caption, hashtags } = req.body;

        const updatedVideo = await Video.findByIdAndUpdate(
            id,
            {
                $set: {
                    caption,
                    hashtags,
                },
            },
            { new: true },
        ).populate('userId', 'username fullName avatar verified');

        res.json({
            success: true,
            data: {
                video: {
                    id: updatedVideo!._id,
                    videoUrl: updatedVideo!.videoUrl,
                    thumbnailUrl: updatedVideo!.thumbnailUrl,
                    caption: updatedVideo!.caption,
                    hashtags: updatedVideo!.hashtags,
                    duration: updatedVideo!.duration,
                    likesCount: updatedVideo!.likesCount,
                    commentsCount: updatedVideo!.commentsCount,
                    sharesCount: updatedVideo!.sharesCount,
                    viewsCount: updatedVideo!.viewsCount,
                    user: {
                        id: (updatedVideo!.user as any)._id,
                        username: (updatedVideo!.user as any).username,
                        fullName: (updatedVideo!.user as any).fullName,
                        avatar: (updatedVideo!.user as any).avatar,
                        verified: (updatedVideo!.user as any).verified,
                    },
                    createdAt: updatedVideo!.createdAt,
                },
            },
        });
    } catch (error) {
        console.error('Update video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Delete video
 */
export const deleteVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        const video = await Video.findById(id);

        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Check if user owns this video
        if (video.userId.toString() !== currentUserId) {
            res.status(403).json({
                success: false,
                error: 'You can only delete your own videos',
            });
            return;
        }

        await Video.findByIdAndDelete(id);

        // TODO: Delete associated likes, comments, saves
        await Like.deleteMany({ video: id });
        await Save.deleteMany({ video: id });

        res.json({
            success: true,
            message: 'Video deleted successfully',
        });
    } catch (error) {
        console.error('Delete video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Like video
 */
export const likeVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        // Check if video exists
        const video = await Video.findById(id);
        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Check if already liked
        const existingLike = await Like.findOne({
            userId: currentUserId,
            videoId: id,
        });

        if (existingLike) {
            res.status(400).json({
                success: false,
                error: 'Already liked this video',
            });
            return;
        }

        // Create like
        await Like.create({
            userId: currentUserId,
            videoId: id,
        });

        // Update video likes count
        await Video.findByIdAndUpdate(id, { $inc: { likesCount: 1 } });

        // Update user likes count
        await User.findByIdAndUpdate(video.userId, { $inc: { likesCount: 1 } });

        res.json({
            success: true,
            message: 'Video liked successfully',
        });
    } catch (error) {
        console.error('Like video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Unlike video
 */
export const unlikeVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        const video = await Video.findById(id);
        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Find and delete like
        const like = await Like.findOneAndDelete({
            userId: currentUserId,
            videoId: id,
        });

        if (!like) {
            res.status(400).json({
                success: false,
                error: 'Not liked this video',
            });
            return;
        }

        // Update counts
        await Video.findByIdAndUpdate(id, { $inc: { likesCount: -1 } });
        await User.findByIdAndUpdate(video.userId, {
            $inc: { likesCount: -1 },
        });

        res.json({
            success: true,
            message: 'Video unliked successfully',
        });
    } catch (error) {
        console.error('Unlike video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Save video
 */
export const saveVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        // Check if video exists
        const video = await Video.findById(id);
        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Check if already saved
        const existingSave = await Save.findOne({
            user: currentUserId,
            video: id,
        });

        if (existingSave) {
            res.status(400).json({
                success: false,
                error: 'Already saved this video',
            });
            return;
        }

        // Create save
        await Save.create({
            user: currentUserId,
            video: id,
        });

        res.json({
            success: true,
            message: 'Video saved successfully',
        });
    } catch (error) {
        console.error('Save video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Unsave video
 */
export const unsaveVideo = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        // Find and delete save
        const save = await Save.findOneAndDelete({
            user: currentUserId,
            video: id,
        });

        if (!save) {
            res.status(400).json({
                success: false,
                error: 'Not saved this video',
            });
            return;
        }

        res.json({
            success: true,
            message: 'Video unsaved successfully',
        });
    } catch (error) {
        console.error('Unsave video error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get user's videos
 */
export const getUserVideos = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;

        const videos = await Video.find({ userId: userId })
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Video.countDocuments({ userId: userId });

        res.json({
            success: true,
            data: {
                videos: videos.map((video) => ({
                    id: video._id.toString(),
                    title: video.title,
                    videoUrl: video.videoUrl,
                    thumbnailUrl: video.thumbnailUrl,
                    caption: video.caption,
                    likesCount: video.likesCount,
                    commentsCount: video.commentsCount,
                    viewsCount: video.viewsCount,
                    sharesCount: video.sharesCount,
                    createdAt: video.createdAt,
                })),
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get user videos error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get user's liked videos
 */
export const getLikedVideos = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;

        // Find all likes by this user
        const likes = await Like.find({ userId: userId })
            .populate('videoId')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Like.countDocuments({ userId: userId });

        // Filter out any null videos (in case video was deleted)
        const videos = likes
            .filter((like: any) => like.videoId)
            .map((like: any) => ({
                id: like.videoId._id.toString(),
                title: like.videoId.title,
                videoUrl: like.videoId.videoUrl,
                thumbnailUrl: like.videoId.thumbnailUrl,
                caption: like.videoId.caption,
                likesCount: like.videoId.likesCount,
                commentsCount: like.videoId.commentsCount,
                viewsCount: like.videoId.viewsCount,
                sharesCount: like.videoId.sharesCount,
                createdAt: like.videoId.createdAt,
            }));

        res.json({
            success: true,
            data: {
                videos,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get liked videos error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get user's saved videos
 */
export const getSavedVideos = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;

        // Find all saves by this user
        const saves = await Save.find({ user: userId })
            .populate('video')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Save.countDocuments({ user: userId });

        // Filter out any null videos (in case video was deleted)
        const videos = saves
            .filter((save: any) => save.video)
            .map((save: any) => ({
                id: save.video._id.toString(),
                title: save.video.title,
                videoUrl: save.video.videoUrl,
                thumbnailUrl: save.video.thumbnailUrl,
                caption: save.video.caption,
                likesCount: save.video.likesCount,
                commentsCount: save.video.commentsCount,
                viewsCount: save.video.viewsCount,
                sharesCount: save.video.sharesCount,
                createdAt: save.video.createdAt,
            }));

        res.json({
            success: true,
            data: {
                videos,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get saved videos error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Increment view count
 */
export const incrementView = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const video = await Video.findById(id);
        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // Increment view count
        await Video.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });

        res.json({
            success: true,
            message: 'View counted',
        });
    } catch (error) {
        console.error('Increment view error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get videos by category
 */
export const getVideosByCategory = async (req: Request, res: Response) => {
    try {
        const { category } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const currentUserId = (req as AuthRequest).user?.userId;

        // Find videos that have the category in their hashtags
        const videos = await Video.find({
            hashtags: { $in: [category.toLowerCase()] },
        })
            .populate('userId', 'username fullName avatar verified')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Video.countDocuments({
            hashtags: { $in: [category.toLowerCase()] },
        });

        // Check if user liked/saved each video
        const videosWithStatus = await Promise.all(
            videos.map(async (video: any) => {
                let isLiked = false;
                let isSaved = false;

                if (currentUserId) {
                    const like = await Like.findOne({
                        userId: currentUserId,
                        videoId: video._id,
                    });
                    const save = await Save.findOne({
                        user: currentUserId,
                        video: video._id,
                    });
                    isLiked = !!like;
                    isSaved = !!save;
                }

                return {
                    id: video._id,
                    title: video.title,
                    description: video.description,
                    videoUrl: video.videoUrl,
                    thumbnailUrl: video.thumbnailUrl,
                    duration: video.duration,
                    viewsCount: video.viewsCount || 0,
                    likesCount: video.likesCount || 0,
                    commentsCount: video.commentsCount || 0,
                    sharesCount: video.sharesCount || 0,
                    hashtags: video.hashtags,
                    music: video.music,
                    user: {
                        id: video.userId._id,
                        username: video.userId.username,
                        fullName: video.userId.fullName,
                        avatar: video.userId.avatar,
                        verified: video.userId.verified,
                    },
                    isLiked,
                    isSaved,
                    createdAt: video.createdAt,
                };
            }),
        );

        res.json({
            success: true,
            data: {
                videos: videosWithStatus,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get videos by category error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};
