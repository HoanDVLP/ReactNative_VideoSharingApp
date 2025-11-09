/**
 * User Controller
 * Handle user-related operations
 */

import { Request, Response } from 'express';
import { User } from '../models/User';
import { Follow } from '../models/Follow';
import { AuthRequest } from '../middleware/auth';

/**
 * Get user by ID
 */
export const getUserById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = (req as AuthRequest).user?.userId;

        const user = await User.findById(id).select('-password');
        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        // Check if current user follows this user
        let isFollowing = false;
        if (currentUserId) {
            const follow = await Follow.findOne({
                followerId: currentUserId,
                followingId: id,
            });
            isFollowing = !!follow;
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
                    isFollowing,
                },
            },
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Update user profile
 */
export const updateProfile = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?.userId;

        // Check if user is updating their own profile
        if (id !== currentUserId) {
            res.status(403).json({
                success: false,
                error: 'You can only update your own profile',
            });
            return;
        }

        const { fullName, bio, website, avatar } = req.body;

        const user = await User.findByIdAndUpdate(
            id,
            {
                $set: {
                    fullName,
                    bio,
                    website,
                    avatar,
                },
            },
            { new: true, runValidators: true },
        ).select('-password');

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
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Follow user
 */
export const followUser = async (req: AuthRequest, res: Response) => {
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

        // Cannot follow yourself
        if (id === currentUserId) {
            res.status(400).json({
                success: false,
                error: 'You cannot follow yourself',
            });
            return;
        }

        // Check if target user exists
        const targetUser = await User.findById(id);
        if (!targetUser) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        // Check if already following
        const existingFollow = await Follow.findOne({
            followerId: currentUserId,
            followingId: id,
        });

        if (existingFollow) {
            res.status(400).json({
                success: false,
                error: 'Already following this user',
            });
            return;
        }

        // Create follow relationship
        await Follow.create({
            followerId: currentUserId,
            followingId: id,
        });

        // Update counts
        await User.findByIdAndUpdate(id, { $inc: { followersCount: 1 } });
        await User.findByIdAndUpdate(currentUserId, {
            $inc: { followingCount: 1 },
        });

        res.json({
            success: true,
            message: 'User followed successfully',
        });
    } catch (error) {
        console.error('Follow user error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Unfollow user
 */
export const unfollowUser = async (req: AuthRequest, res: Response) => {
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

        // Find and delete follow relationship
        const follow = await Follow.findOneAndDelete({
            followerId: currentUserId,
            followingId: id,
        });

        if (!follow) {
            res.status(400).json({
                success: false,
                error: 'Not following this user',
            });
            return;
        }

        // Update counts
        await User.findByIdAndUpdate(id, { $inc: { followersCount: -1 } });
        await User.findByIdAndUpdate(currentUserId, {
            $inc: { followingCount: -1 },
        });

        res.json({
            success: true,
            message: 'User unfollowed successfully',
        });
    } catch (error) {
        console.error('Unfollow user error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get user followers
 */
export const getFollowers = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = (req as AuthRequest).user?.userId;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const followers = await Follow.find({ followingId: id })
            .populate(
                'followerId',
                'username fullName avatar bio verified followersCount followingCount',
            )
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Follow.countDocuments({ followingId: id });

        // Filter out null/deleted users
        const validFollowers = followers.filter((f: any) => f.followerId);

        // Check if current user follows each follower
        const userIds = validFollowers.map((f: any) => f.followerId._id);
        const currentUserFollows = currentUserId
            ? await Follow.find({
                  followerId: currentUserId,
                  followingId: { $in: userIds },
              })
            : [];
        const followingSet = new Set(
            currentUserFollows.map((f) => f.followingId.toString()),
        );

        res.json({
            success: true,
            data: {
                users: validFollowers.map((f: any) => ({
                    id: f.followerId._id.toString(),
                    username: f.followerId.username,
                    fullName: f.followerId.fullName,
                    avatar: f.followerId.avatar,
                    bio: f.followerId.bio,
                    verified: f.followerId.verified,
                    followersCount: f.followerId.followersCount || 0,
                    followingCount: f.followerId.followingCount || 0,
                    isFollowing: followingSet.has(f.followerId._id.toString()),
                    followedAt: f.createdAt,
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
        console.error('Get followers error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Get user following
 */
export const getFollowing = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = (req as AuthRequest).user?.userId;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const following = await Follow.find({ followerId: id })
            .populate(
                'followingId',
                'username fullName avatar bio verified followersCount followingCount',
            )
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Follow.countDocuments({ followerId: id });

        // Filter out null/deleted users
        const validFollowing = following.filter((f: any) => f.followingId);

        // Check if current user follows each user in following list
        const userIds = validFollowing.map((f: any) => f.followingId._id);
        const currentUserFollows = currentUserId
            ? await Follow.find({
                  followerId: currentUserId,
                  followingId: { $in: userIds },
              })
            : [];
        const followingSet = new Set(
            currentUserFollows.map((f) => f.followingId.toString()),
        );

        res.json({
            success: true,
            data: {
                users: validFollowing.map((f: any) => ({
                    id: f.followingId._id.toString(),
                    username: f.followingId.username,
                    fullName: f.followingId.fullName,
                    avatar: f.followingId.avatar,
                    bio: f.followingId.bio,
                    verified: f.followingId.verified,
                    followersCount: f.followingId.followersCount || 0,
                    followingCount: f.followingId.followingCount || 0,
                    isFollowing: followingSet.has(f.followingId._id.toString()),
                    followedAt: f.createdAt,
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
        console.error('Get following error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};

/**
 * Search users
 */
export const searchUsers = async (req: Request, res: Response) => {
    try {
        const { q } = req.query;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const currentUserId = (req as AuthRequest).user?.userId;

        if (!q) {
            res.status(400).json({
                success: false,
                error: 'Search query is required',
            });
            return;
        }

        // Search by username or fullName
        const users = await User.find({
            $or: [
                { username: { $regex: q, $options: 'i' } },
                { fullName: { $regex: q, $options: 'i' } },
            ],
        })
            .select('-password')
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await User.countDocuments({
            $or: [
                { username: { $regex: q, $options: 'i' } },
                { fullName: { $regex: q, $options: 'i' } },
            ],
        });

        // Check if current user follows each user
        const usersWithFollowStatus = await Promise.all(
            users.map(async (user: any) => {
                let isFollowing = false;
                if (currentUserId) {
                    const follow = await Follow.findOne({
                        followerId: currentUserId,
                        followingId: user._id,
                    });
                    isFollowing = !!follow;
                }

                return {
                    id: user._id,
                    username: user.username,
                    fullName: user.fullName,
                    avatar: user.avatar,
                    bio: user.bio,
                    verified: user.verified,
                    followersCount: user.followersCount,
                    followingCount: user.followingCount,
                    isFollowing,
                };
            }),
        );

        res.json({
            success: true,
            data: {
                users: usersWithFollowStatus,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error',
        });
    }
};
