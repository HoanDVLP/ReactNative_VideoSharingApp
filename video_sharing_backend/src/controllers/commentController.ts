/**
 * Comment Controller
 * Handle comment operations with nested replies
 */

import { Request, Response } from 'express';
import { Comment } from '../models/Comment';
import { Video } from '../models/Video';
import { AuthRequest } from '../middleware/auth';

/**
 * Get comments for a video (with nested replies)
 */
export const getVideoComments = async (req: Request, res: Response) => {
    try {
        const { videoId } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        // Get top-level comments (no parent)
        const comments = await Comment.find({
            videoId: videoId,
            parentId: null,
        })
            .populate('userId', 'username fullName avatar verified')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Comment.countDocuments({
            videoId: videoId,
            parentId: null,
        });

        // Get replies for each comment recursively
        const commentsWithReplies = await Promise.all(
            comments.map(async (comment) => {
                const replies = await getCommentReplies(comment._id.toString());
                return {
                    id: comment._id,
                    content: comment.text, // Map text to content
                    likesCount: comment.likesCount,
                    repliesCount: comment.repliesCount,
                    isLiked: false, // TODO: Check if current user liked
                    user: {
                        id: (comment.userId as any)._id,
                        username: (comment.userId as any).username,
                        fullName: (comment.userId as any).fullName,
                        avatar: (comment.userId as any).avatar,
                        verified: (comment.userId as any).verified,
                        followersCount: 0,
                        followingCount: 0,
                        likesCount: 0,
                    },
                    replies,
                    createdAt: comment.createdAt,
                };
            }),
        );

        res.json({
            success: true,
            data: {
                comments: commentsWithReplies,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Get video comments error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Helper function to get nested replies
 */
async function getCommentReplies(commentId: string): Promise<any[]> {
    const replies = await Comment.find({ parentId: commentId })
        .populate('userId', 'username fullName avatar verified')
        .sort({ createdAt: 1 });

    return await Promise.all(
        replies.map(async (reply) => {
            const nestedReplies = await getCommentReplies(reply._id.toString());
            return {
                id: reply._id,
                content: reply.text, // Map text to content
                likesCount: reply.likesCount,
                repliesCount: reply.repliesCount,
                isLiked: false,
                user: {
                    id: (reply.userId as any)._id,
                    username: (reply.userId as any).username,
                    fullName: (reply.userId as any).fullName,
                    avatar: (reply.userId as any).avatar,
                    verified: (reply.userId as any).verified,
                    followersCount: 0,
                    followingCount: 0,
                    likesCount: 0,
                },
                replies: nestedReplies,
                createdAt: reply.createdAt,
            };
        }),
    );
}

/**
 * Create comment
 */
export const createComment = async (req: AuthRequest, res: Response) => {
    try {
        const { videoId } = req.params;
        const currentUserId = req.user?.userId;

        if (!currentUserId) {
            res.status(401).json({
                success: false,
                error: 'Unauthorized',
            });
            return;
        }

        const { text, content, parentId } = req.body;
        const commentText = text || content; // Accept both text and content

        if (!commentText || commentText.trim() === '') {
            res.status(400).json({
                success: false,
                error: 'Comment text is required',
            });
            return;
        }

        // Check if video exists
        const video = await Video.findById(videoId);
        if (!video) {
            res.status(404).json({
                success: false,
                error: 'Video not found',
            });
            return;
        }

        // If replying, check if parent comment exists
        if (parentId) {
            const parentComment = await Comment.findById(parentId);
            if (!parentComment) {
                res.status(404).json({
                    success: false,
                    error: 'Parent comment not found',
                });
                return;
            }
        }

        // Create comment
        const comment = await Comment.create({
            videoId: videoId,
            userId: currentUserId,
            text: commentText.trim(),
            parentId: parentId || null,
        });

        // Update video comments count
        await Video.findByIdAndUpdate(videoId, {
            $inc: { commentsCount: 1 },
        });

        // If reply, update parent comment replies count
        if (parentId) {
            await Comment.findByIdAndUpdate(parentId, {
                $inc: { repliesCount: 1 },
            });
        }

        const populatedComment = await Comment.findById(comment._id).populate(
            'userId',
            'username fullName avatar verified',
        );

        res.status(201).json({
            success: true,
            data: {
                id: populatedComment!._id,
                content: populatedComment!.text, // Map text to content for frontend
                likesCount: populatedComment!.likesCount,
                repliesCount: populatedComment!.repliesCount,
                user: {
                    id: (populatedComment!.userId as any)._id,
                    username: (populatedComment!.userId as any).username,
                    fullName: (populatedComment!.userId as any).fullName,
                    avatar: (populatedComment!.userId as any).avatar,
                    verified: (populatedComment!.userId as any).verified,
                    followersCount: 0,
                    followingCount: 0,
                    likesCount: 0,
                },
                createdAt: populatedComment!.createdAt,
            },
        });
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Update comment
 */
export const updateComment = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        const comment = await Comment.findById(id);

        if (!comment) {
            res.status(404).json({
                success: false,
                error: 'Comment not found',
            });
            return;
        }

        // Check if user owns this comment
        if (comment.user.toString() !== currentUserId) {
            res.status(403).json({
                success: false,
                error: 'You can only update your own comments',
            });
            return;
        }

        const { text } = req.body;

        if (!text || text.trim() === '') {
            res.status(400).json({
                success: false,
                error: 'Comment text is required',
            });
            return;
        }

        const updatedComment = await Comment.findByIdAndUpdate(
            id,
            { $set: { text: text.trim() } },
            { new: true },
        ).populate('user', 'username fullName avatar verified');

        res.json({
            success: true,
            data: {
                comment: {
                    id: updatedComment!._id,
                    text: updatedComment!.text,
                    likesCount: updatedComment!.likesCount,
                    repliesCount: updatedComment!.repliesCount,
                    user: {
                        id: (updatedComment!.user as any)._id,
                        username: (updatedComment!.user as any).username,
                        fullName: (updatedComment!.user as any).fullName,
                        avatar: (updatedComment!.user as any).avatar,
                        verified: (updatedComment!.user as any).verified,
                    },
                    createdAt: updatedComment!.createdAt,
                },
            },
        });
    } catch (error) {
        console.error('Update comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Delete comment
 */
export const deleteComment = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        const comment = await Comment.findById(id);

        if (!comment) {
            res.status(404).json({
                success: false,
                error: 'Comment not found',
            });
            return;
        }

        // Check if user owns this comment
        if (comment.user.toString() !== currentUserId) {
            res.status(403).json({
                success: false,
                error: 'You can only delete your own comments',
            });
            return;
        }

        // Delete comment and all its replies recursively
        await deleteCommentAndReplies(id);

        // Update video comments count
        await Video.findByIdAndUpdate(comment.video, {
            $inc: { commentsCount: -1 },
        });

        // If it's a reply, update parent comment replies count
        if (comment.parentId) {
            await Comment.findByIdAndUpdate(comment.parentId, {
                $inc: { repliesCount: -1 },
            });
        }

        res.json({
            success: true,
            message: 'Comment deleted successfully',
        });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Helper function to delete comment and all nested replies
 */
async function deleteCommentAndReplies(commentId: string): Promise<void> {
    // Find all replies
    const replies = await Comment.find({ parentId: commentId });

    // Recursively delete each reply and its nested replies
    for (const reply of replies) {
        await deleteCommentAndReplies(reply._id.toString());
    }

    // Delete the comment itself
    await Comment.findByIdAndDelete(commentId);
}

/**
 * Like comment
 */
export const likeComment = async (req: AuthRequest, res: Response) => {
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

        const comment = await Comment.findById(id);
        if (!comment) {
            res.status(404).json({
                success: false,
                error: 'Comment not found',
            });
            return;
        }

        // Simple like increment (can be enhanced with Like model for comment likes)
        await Comment.findByIdAndUpdate(id, { $inc: { likesCount: 1 } });

        res.json({
            success: true,
            message: 'Comment liked successfully',
        });
    } catch (error) {
        console.error('Like comment error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};
