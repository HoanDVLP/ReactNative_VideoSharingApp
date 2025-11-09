/**
 * Video API Service
 * Service để call các API liên quan đến Video
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS, replaceUrlParams } from '@/src/config/api';
import { type Video, type Comment } from '@/src/types';

export interface VideosResponse {
    videos: Video[];
    total: number;
    page: number;
    limit: number;
}

export interface CommentsResponse {
    comments: Comment[];
    total: number;
    page: number;
    limit: number;
}

export interface UploadVideoData {
    title: string;
    description?: string;
    hashtags?: string[];
    videoFile: File | Blob;
    thumbnail?: File | Blob;
}

export const videoService = {
    /**
     * Lấy danh sách videos (feed)
     */
    async getVideos(page = 1, limit = 10) {
        return apiClient.get<VideosResponse>(API_ENDPOINTS.VIDEOS, {
            page,
            limit,
        });
    },

    /**
     * Lấy chi tiết một video
     */
    async getVideoDetail(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.VIDEO_DETAIL, {
            id: videoId,
        });
        return apiClient.get<Video>(endpoint);
    },

    /**
     * Upload video mới
     */
    async uploadVideo(data: UploadVideoData) {
        const formData = new FormData();
        formData.append('title', data.title);

        if (data.description) {
            formData.append('description', data.description);
        }

        if (data.hashtags && data.hashtags.length > 0) {
            formData.append('hashtags', JSON.stringify(data.hashtags));
        }

        formData.append('video', data.videoFile as any);

        if (data.thumbnail) {
            formData.append('thumbnail', data.thumbnail as any);
        }

        return apiClient.upload<Video>(API_ENDPOINTS.UPLOAD_VIDEO, formData);
    },

    /**
     * Xóa video
     */
    async deleteVideo(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.DELETE_VIDEO, {
            id: videoId,
        });
        return apiClient.delete<{ message: string }>(endpoint);
    },

    /**
     * Like video
     */
    async likeVideo(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.LIKE_VIDEO, {
            id: videoId,
        });
        return apiClient.post<{ message: string }>(endpoint);
    },

    /**
     * Unlike video
     */
    async unlikeVideo(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.UNLIKE_VIDEO, {
            id: videoId,
        });
        return apiClient.delete<{ message: string }>(endpoint);
    },

    /**
     * Save video
     */
    async saveVideo(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.SAVE_VIDEO, {
            id: videoId,
        });
        return apiClient.post<{ message: string }>(endpoint);
    },

    /**
     * Unsave video
     */
    async unsaveVideo(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.UNSAVE_VIDEO, {
            id: videoId,
        });
        return apiClient.delete<{ message: string }>(endpoint);
    },

    /**
     * Increment view count
     */
    async incrementView(videoId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.INCREMENT_VIEW, {
            id: videoId,
        });
        return apiClient.post<{ message: string }>(endpoint);
    },

    /**
     * Lấy videos theo category
     */
    async getVideosByCategory(category: string, page = 1, limit = 20) {
        const endpoint = `/videos/category/${category}`;
        return apiClient.get<{
            videos: Video[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
            };
        }>(endpoint, { page, limit });
    },

    /**
     * Lấy comments của video
     */
    async getComments(videoId: string, page = 1, limit = 20) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.VIDEO_COMMENTS, {
            videoId: videoId,
        });
        return apiClient.get<CommentsResponse>(endpoint, { page, limit });
    },

    /**
     * Thêm comment vào video
     */
    async addComment(videoId: string, content: string, parentId?: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.ADD_COMMENT, {
            videoId: videoId,
        });
        return apiClient.post<Comment>(endpoint, {
            content,
            ...(parentId && { parentId }),
        });
    },

    /**
     * Like comment
     */
    async likeComment(commentId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.LIKE_COMMENT, {
            id: commentId,
        });
        return apiClient.post<{ message: string }>(endpoint);
    },

    /**
     * Delete comment
     */
    async deleteComment(commentId: string) {
        const endpoint = replaceUrlParams(API_ENDPOINTS.DELETE_COMMENT, {
            id: commentId,
        });
        return apiClient.delete<{ message: string }>(endpoint);
    },

    /**
     * Search videos
     */
    async searchVideos(query: string, page = 1, limit = 20) {
        return apiClient.get<VideosResponse>(API_ENDPOINTS.SEARCH_VIDEOS, {
            q: query,
            page,
            limit,
        });
    },
};
