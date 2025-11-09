/**
 * Upload Screen Usage Example
 * Ví dụ sử dụng màn hình upload
 */

import { router } from 'expo-router';

// Hoặc từ tab navigation (đã có sẵn)
// Chỉ cần nhấn vào tab "Upload"

// ============================================
// 2. SỬ DỤNG UPLOAD COMPONENTS
// ============================================

import React, { useState } from 'react';
import {
    MediaPicker,
    HashtagInput,
    SocialShareToggle,
    PrivacySelector,
} from '@/src/components/upload';

// ============================================
// 3. SỬ DỤNG UPLOAD SERVICE
// ============================================

import {
    uploadVideo,
    uploadImage,
    saveDraft,
} from '@/src/services/uploadService';

// ============================================
// 4. FULL WORKFLOW EXAMPLE
// ============================================

import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// ============================================
// 1. NAVIGATE ĐẾN UPLOAD SCREEN
// ============================================

// Từ bất kỳ màn hình nào:
export const navigateToUpload = () => {
    router.push('/(tabs)/upload');
};

export const UploadExample = () => {
    // State management
    const [mediaUri, setMediaUri] = useState<string | null>(null);
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [privacy, setPrivacy] = useState<'all' | 'friends' | 'private'>(
        'all',
    );
    const [platforms, setPlatforms] = useState([
        { id: 'facebook', name: 'Facebook', icon: '📘', enabled: true },
        { id: 'twitter', name: 'Twitter', icon: '🐦', enabled: false },
        { id: 'instagram', name: 'Instagram', icon: '📷', enabled: true },
    ]);

    // Media picker
    const handleMediaSelected = (uri: string) => {
        setMediaUri(uri);
    };

    // Platform toggle
    const handleTogglePlatform = (platformId: string) => {
        setPlatforms((prev) =>
            prev.map((p) =>
                p.id === platformId ? { ...p, enabled: !p.enabled } : p,
            ),
        );
    };

    return (
        <>
            {/* Chọn ảnh/video */}
            <MediaPicker
                mediaUri={mediaUri}
                onMediaSelected={handleMediaSelected}
            />

            {/* Nhập hashtags */}
            <HashtagInput hashtags={hashtags} onHashtagsChange={setHashtags} />

            {/* Chọn quyền riêng tư */}
            <PrivacySelector selectedOption={privacy} onSelect={setPrivacy} />

            {/* Toggle social platforms */}
            <SocialShareToggle
                platforms={platforms}
                onToggle={handleTogglePlatform}
            />
        </>
    );
};

// Upload video
export const uploadVideoExample = async () => {
    try {
        const result = await uploadVideo(
            'file:///path/to/video.mp4',
            'file:///path/to/thumbnail.jpg',
            {
                title: 'My Amazing Video',
                description: 'This is a great video about...',
                hashtags: ['travel', 'adventure', 'vlog'],
                privacy: 'public',
                socialPlatforms: {
                    facebook: true,
                    twitter: false,
                    instagram: true,
                },
            },
        );

        console.log('Upload success:', result);
        return result;
    } catch (error) {
        console.error('Upload failed:', error);
        throw error;
    }
};

// Upload image
export const uploadImageExample = async () => {
    try {
        const result = await uploadImage('file:///path/to/image.jpg', {
            title: 'Beautiful Sunset',
            description: 'Captured at the beach',
            hashtags: ['photography', 'sunset', 'nature'],
            privacy: 'friends',
        });

        console.log('Upload success:', result);
        return result;
    } catch (error) {
        console.error('Upload failed:', error);
        throw error;
    }
};

// Save draft
export const saveDraftExample = async () => {
    try {
        const draft = await saveDraft('file:///path/to/media.mp4', {
            title: 'Draft Title',
            description: 'Work in progress...',
            hashtags: ['draft'],
            privacy: 'private',
        });

        console.log('Draft saved:', draft);
        return draft;
    } catch (error) {
        console.error('Save draft failed:', error);
        throw error;
    }
};

export const fullUploadWorkflow = async () => {
    // Step 1: Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
        Alert.alert(
            'Permission needed',
            'Please grant media library permission',
        );
        return;
    }

    // Step 2: Pick media
    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.8,
    });

    if (result.canceled) {
        return;
    }

    const mediaUri = result.assets[0].uri;
    const isVideo = result.assets[0].type === 'video';

    // Step 3: Collect post data
    const postData = {
        title: 'My Post Title',
        description: 'This is my post description',
        hashtags: ['tag1', 'tag2', 'tag3'],
        privacy: 'public' as const,
        socialPlatforms: {
            facebook: true,
            twitter: false,
            instagram: true,
        },
    };

    // Step 4: Upload
    try {
        let uploadResult;

        if (isVideo) {
            // For video, need thumbnail
            uploadResult = await uploadVideo(
                mediaUri,
                mediaUri, // Use same for now, should generate thumbnail
                postData,
            );
        } else {
            uploadResult = await uploadImage(mediaUri, postData);
        }

        Alert.alert('Success!', 'Your post has been uploaded');
        console.log('Upload result:', uploadResult);

        return uploadResult;
    } catch (error) {
        Alert.alert('Error', 'Failed to upload. Please try again.');
        console.error('Upload error:', error);
    }
};

// ============================================
// 5. NAVIGATE TO REVIEW SCREEN
// ============================================

export const navigateToReview = (
    mediaUri: string,
    title: string,
    description: string,
    hashtags: string[],
) => {
    router.push({
        pathname: '/post-review',
        params: {
            mediaUri,
            title,
            description,
            hashtags: JSON.stringify(hashtags),
        },
    });
};

// ============================================
// 6. HANDLE DRAFT
// ============================================

export const handleDraftSave = async (
    mediaUri: string,
    title: string,
    description: string,
    hashtags: string[],
) => {
    try {
        const draft = await saveDraft(mediaUri, {
            title,
            description,
            hashtags,
            privacy: 'private',
        });

        Alert.alert('Draft Saved', 'You can continue editing later');
        return draft;
    } catch (error) {
        Alert.alert('Error', 'Failed to save draft');
        console.error(error);
    }
};

// ============================================
// 7. VALIDATION HELPERS
// ============================================

export const validateUploadData = (
    mediaUri: string | null,
    title: string,
    description: string,
): { valid: boolean; error?: string } => {
    if (!mediaUri) {
        return { valid: false, error: 'Please select a photo or video' };
    }

    if (!title.trim()) {
        return { valid: false, error: 'Title is required' };
    }

    if (title.length > 100) {
        return {
            valid: false,
            error: 'Title must be less than 100 characters',
        };
    }

    if (description.length > 500) {
        return {
            valid: false,
            error: 'Description must be less than 500 characters',
        };
    }

    return { valid: true };
};

// ============================================
// 8. USAGE IN A COMPONENT
// ============================================

export const UploadScreenExample = () => {
    const [mediaUri, setMediaUri] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    const handlePost = async () => {
        // Validate
        const validation = validateUploadData(mediaUri, title, description);
        if (!validation.valid) {
            Alert.alert('Validation Error', validation.error);
            return;
        }

        setIsUploading(true);

        try {
            // Upload
            await uploadImage(mediaUri!, {
                title,
                description,
                hashtags,
                privacy: 'public',
            });

            Alert.alert('Success', 'Post uploaded!');

            // Reset form
            setMediaUri(null);
            setTitle('');
            setDescription('');
            setHashtags([]);

            // Navigate away
            router.back();
        } catch (error) {
            Alert.alert('Error', 'Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    return null; // UI implementation
};

export default {
    navigateToUpload,
    uploadVideoExample,
    uploadImageExample,
    saveDraftExample,
    fullUploadWorkflow,
    navigateToReview,
    handleDraftSave,
    validateUploadData,
};
