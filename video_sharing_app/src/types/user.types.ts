/**
 * User related types
 * Định nghĩa các kiểu dữ liệu liên quan đến User
 */

export interface User {
    id: string;
    username: string;
    fullName: string;
    avatar: string;
    bio?: string;
    website?: string;
    verified?: boolean;
    followersCount: number;
    followingCount: number;
    likesCount: number;
    isFollowing?: boolean;
}

export interface UserStats {
    videosCount: number;
    imagesCount: number;
    followersCount: number;
    followingCount: number;
    likesCount: number;
}

export interface Story {
    id: string;
    user: User;
    thumbnailUrl: string;
    isViewed: boolean;
    createdAt: string;
}

export interface FollowRelation {
    id: string;
    user: User;
    isFollowing: boolean;
}
