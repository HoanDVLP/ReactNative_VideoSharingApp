/**
 * Upload Service
 * Service để upload ảnh và video lên server
 */

import { apiClient } from './apiClient';
import { Video } from '@/src/types/video.types';

export interface UploadPostData {
    title: string;
    description?: string;
    hashtags?: string[];
    privacy: 'public' | 'friends' | 'private';
    socialPlatforms?: {
        facebook: boolean;
        twitter: boolean;
        instagram: boolean;
    };
}

/**
 * Upload video lên server (Real Upload - uploads actual file)
 */
export const uploadVideo = async (
    videoUri: string,
    thumbnailUri: string,
    data: UploadPostData,
): Promise<Video> => {
    try {
        // Create FormData for real file upload
        const formData = new FormData();

        // Add video file - React Native FormData format
        formData.append('media', {
            uri: videoUri,
            type: 'video/mp4',
            name: 'video.mp4',
        } as any);

        // Add metadata
        formData.append('title', data.title);
        if (data.description) {
            formData.append('caption', data.description);
        }
        if (data.hashtags && data.hashtags.length > 0) {
            formData.append('hashtags', JSON.stringify(data.hashtags));
        }
        formData.append('duration', '1'); // Video has duration > 0

        console.log('📤 Uploading video...', {
            uri: videoUri,
            title: data.title,
        });

        const response = await apiClient.upload<any>(
            '/videos/upload',
            formData,
        );

        if (!response.success || !response.data) {
            throw new Error(response.error || 'Upload failed');
        }

        // Transform response to match Video type
        const videoData = response.data.video || response.data;
        return {
            id: videoData.id,
            title: videoData.title || data.title,
            description: videoData.caption || data.description || '',
            thumbnailUrl: videoData.thumbnailUrl,
            videoUrl: videoData.videoUrl,
            hashtags: videoData.hashtags || [],
            duration: videoData.duration || 1,
            likesCount: videoData.likesCount || 0,
            commentsCount: videoData.commentsCount || 0,
            sharesCount: videoData.sharesCount || 0,
            viewsCount: videoData.viewsCount || 0,
            isLiked: false,
            isSaved: false,
            user: videoData.user,
            createdAt: videoData.createdAt,
        };
    } catch (error) {
        console.error('Upload video error:', error);
        throw error;
    }
};

/**
 * Upload ảnh lên server (Real Upload - uploads actual image)
 */
export const uploadImage = async (
    imageUri: string,
    data: UploadPostData,
): Promise<Video> => {
    try {
        // Create FormData for real file upload
        const formData = new FormData();

        // Add image file - React Native FormData format
        formData.append('media', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'image.jpg',
        } as any);

        // Add metadata
        formData.append('title', data.title);
        if (data.description) {
            formData.append('caption', data.description);
        }
        if (data.hashtags && data.hashtags.length > 0) {
            formData.append('hashtags', JSON.stringify(data.hashtags));
        }
        formData.append('duration', '0'); // Image has duration = 0

        console.log('📤 Uploading image...', {
            uri: imageUri,
            title: data.title,
        });

        const response = await apiClient.upload<any>(
            '/videos/upload',
            formData,
        );

        if (!response.success || !response.data) {
            throw new Error(response.error || 'Upload failed');
        }

        // Transform response to match Video type
        const videoData = response.data.video || response.data;
        return {
            id: videoData.id,
            title: videoData.title || data.title,
            description: videoData.caption || data.description || '',
            thumbnailUrl: videoData.thumbnailUrl,
            videoUrl: videoData.videoUrl,
            hashtags: videoData.hashtags || [],
            duration: 0,
            likesCount: videoData.likesCount || 0,
            commentsCount: videoData.commentsCount || 0,
            sharesCount: videoData.sharesCount || 0,
            viewsCount: videoData.viewsCount || 0,
            isLiked: false,
            isSaved: false,
            user: videoData.user,
            createdAt: videoData.createdAt,
        };
    } catch (error) {
        console.error('Upload image error:', error);
        throw error;
    }
};

/**
 * Lưu draft
 */
export const saveDraft = async (
    mediaUri: string,
    data: Partial<UploadPostData>,
): Promise<{ id: string }> => {
    try {
        const response = await apiClient.post<{ id: string }>('/videos/draft', {
            mediaUri,
            ...data,
        });

        if (!response.success || !response.data) {
            throw new Error(response.error || 'Save draft failed');
        }

        return response.data;
    } catch (error) {
        console.error('Save draft error:', error);
        throw error;
    }
};

export default {
    uploadVideo,
    uploadImage,
    saveDraft,
};
