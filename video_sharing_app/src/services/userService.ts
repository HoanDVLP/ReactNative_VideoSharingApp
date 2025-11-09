/**
 * User API Service
 * Service để call các API liên quan đến User
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS, replaceUrlParams } from '@/src/config/api';
import { type User, type Video } from '@/src/types';

export interface UserProfileResponse {
    user: User;
    isFollowing: boolean;
}

export interface FollowersResponse {
    users: SearchUser[];
    total: number;
    page: number;
    limit: number;
}

export interface UpdateProfileData {
    fullName?: string;
    username?: string;
    bio?: string;
    avatar?: string;
    website?: string;
}

export interface SearchUser {
    id: string;
    username: string;
    fullName: string;
    avatar?: string;
    bio?: string;
    verified: boolean;
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
}

export interface SearchUsersResponse {
    users: SearchUser[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

export const userService = {
    /**
     * Lấy thông tin profile của user
     */
    async getUserProfile(userId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.USER_PROFILE, {
            id: userId,
        });
        return apiClient.get<UserProfileResponse>(endpoint);
    },

    /**
     * Update profile của current user
     */
    async updateProfile(userId: string, data: UpdateProfileData) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.UPDATE_PROFILE, {
            id: userId,
        });
        return apiClient.put<User>(endpoint, data);
    },

    /**
     * Follow một user
     */
    async followUser(userId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.FOLLOW_USER, {
            id: userId,
        });
        return apiClient.post<{ message: string }>(endpoint);
    },

    /**
     * Unfollow một user
     */
    async unfollowUser(userId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.UNFOLLOW_USER, {
            id: userId,
        });
        return apiClient.delete<{ message: string }>(endpoint);
    },

    /**
     * Lấy danh sách followers
     */
    async getFollowers(userId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.USER_FOLLOWERS, {
            id: userId,
        });
        return apiClient.get<FollowersResponse>(endpoint, { page, limit });
    },

    /**
     * Lấy danh sách following
     */
    async getFollowing(userId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.USER_FOLLOWING, {
            id: userId,
        });
        return apiClient.get<FollowersResponse>(endpoint, { page, limit });
    },

    /**
     * Lấy danh sách videos của user
     */
    async getUserVideos(userId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.USER_VIDEOS, {
            userId: userId,
        });
        return apiClient.get<{ videos: Video[]; total: number }>(endpoint, {
            page,
            limit,
        });
    },

    /**
     * Lấy danh sách videos đã like
     */
    async getLikedVideos(userId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.LIKED_VIDEOS, {
            userId: userId,
        });
        return apiClient.get<{ videos: Video[]; total: number }>(endpoint, {
            page,
            limit,
        });
    },

    /**
     * Lấy danh sách videos đã save
     */
    async getSavedVideos(userId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.SAVED_VIDEOS, {
            userId: userId,
        });
        return apiClient.get<{ videos: Video[]; total: number }>(endpoint, {
            page,
            limit,
        });
    },

    /**
     * Tìm kiếm users
     */
    async searchUsers(query: string, page = 1, limit = 20) {
        return apiClient.get<SearchUsersResponse>('/users/search', {
            q: query,
            page,
            limit,
        });
    },
};
