/**
 * Upload Screen
 * Màn hình upload video/ảnh lên mạng xã hội
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import {
    MediaPicker,
    HashtagInput,
    SocialShareToggle,
    PrivacySelector,
} from '@/src/components/upload';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';
import { uploadVideo, uploadImage } from '@/src/services/uploadService';

interface SocialPlatform {
    id: string;
    name: string;
    icon: string;
    enabled: boolean;
}

export default function UploadScreen() {
    const [mediaUri, setMediaUri] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [privacy, setPrivacy] = useState<'all' | 'friends' | 'private'>(
        'all',
    );
    const [socialPlatforms, setSocialPlatforms] = useState<SocialPlatform[]>([
        { id: 'facebook', name: 'Facebook', icon: 'FB', enabled: true },
        { id: 'twitter', name: 'Twitter', icon: 'TW', enabled: false },
        { id: 'instagram', name: 'Instagram', icon: 'IG', enabled: true },
    ]);
    const [isUploading, setIsUploading] = useState(false);

    const handleMediaSelected = (uri: string, type: 'image' | 'video') => {
        setMediaUri(uri);
        setMediaType(type);
    };

    const handleTogglePlatform = (platformId: string) => {
        setSocialPlatforms((prev) =>
            prev.map((p) =>
                p.id === platformId ? { ...p, enabled: !p.enabled } : p,
            ),
        );
    };

    const handleSaveDraft = async () => {
        if (!mediaUri) {
            Alert.alert('No media', 'Please select a photo or video first');
            return;
        }

        // TODO: Implement save draft logic
        Alert.alert('Draft saved', 'Your post has been saved as draft');
    };

    const handlePost = async () => {
        if (!mediaUri) {
            Alert.alert('No media', 'Please select a photo or video first');
            return;
        }

        if (!title.trim()) {
            Alert.alert('Title required', 'Please enter a title for your post');
            return;
        }

        setIsUploading(true);

        try {
            // Prepare upload data
            const uploadData = {
                title: title.trim(),
                description: description.trim(),
                hashtags,
                privacy:
                    privacy === 'all'
                        ? 'public'
                        : privacy === 'friends'
                        ? 'friends'
                        : 'private',
                socialPlatforms: {
                    facebook:
                        socialPlatforms.find((p) => p.id === 'facebook')
                            ?.enabled || false,
                    twitter:
                        socialPlatforms.find((p) => p.id === 'twitter')
                            ?.enabled || false,
                    instagram:
                        socialPlatforms.find((p) => p.id === 'instagram')
                            ?.enabled || false,
                },
            };

            // Use mediaType state instead of checking URI
            const isVideo = mediaType === 'video';

            console.log('📤 Uploading...', {
                isVideo,
                mediaType,
                mediaUri,
                uploadData,
            });

            // Upload to backend
            let uploadedVideo;
            if (isVideo) {
                uploadedVideo = await uploadVideo(
                    mediaUri,
                    mediaUri,
                    uploadData as any,
                );
            } else {
                uploadedVideo = await uploadImage(mediaUri, uploadData as any);
            }

            console.log('✅ Upload successful:', uploadedVideo);

            Alert.alert(
                'Success!',
                'Your post has been uploaded successfully',
                [
                    {
                        text: 'View Profile',
                        onPress: () => {
                            // Reset form
                            setMediaUri(null);
                            setTitle('');
                            setDescription('');
                            setHashtags([]);
                            // Navigate to profile tab to see the new video
                            router.push('/(tabs)/profile');
                        },
                    },
                ],
            );
        } catch (error) {
            console.error('Upload error:', error);
            Alert.alert('Error', 'Failed to upload post. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.headerButton}>✕</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Post on social</Text>
                <TouchableOpacity
                    onPress={() => {
                        if (mediaUri && title) {
                            router.push({
                                pathname: '/post-review',
                                params: {
                                    mediaUri,
                                    title,
                                    description,
                                    hashtags: JSON.stringify(hashtags),
                                },
                            });
                        }
                    }}
                    disabled={!mediaUri || !title}
                >
                    <Text
                        style={[
                            styles.reviewButton,
                            (!mediaUri || !title) &&
                                styles.reviewButtonDisabled,
                        ]}
                    >
                        Review
                    </Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Media Picker */}
                    <MediaPicker
                        mediaUri={mediaUri}
                        onMediaSelected={handleMediaSelected}
                    />

                    {mediaUri && (
                        <TouchableOpacity
                            style={styles.changeCoverButton}
                            onPress={() => setMediaUri(null)}
                        >
                            <Text style={styles.changeCoverText}>
                                Change cover photo
                            </Text>
                        </TouchableOpacity>
                    )}

                    {/* Title Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Title</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Add title"
                            placeholderTextColor={AppColors.neutral.gray400}
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />
                    </View>

                    {/* Description Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Add description"
                            placeholderTextColor={AppColors.neutral.gray400}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            maxLength={500}
                        />
                    </View>

                    {/* Hashtag Input */}
                    <HashtagInput
                        hashtags={hashtags}
                        onHashtagsChange={setHashtags}
                    />

                    {/* Tag Someone - Placeholder */}
                    <TouchableOpacity style={styles.actionRow}>
                        <Text style={styles.actionLabel}>Tag someone</Text>
                        <View style={styles.actionRight}>
                            <Text style={styles.actionValue}>3 people</Text>
                            <Text style={styles.actionArrow}>›</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Comments Toggle */}
                    <View style={styles.commentsSection}>
                        <Text style={styles.label}>Comments</Text>
                        <PrivacySelector
                            selectedOption={privacy}
                            onSelect={setPrivacy}
                        />
                    </View>

                    {/* Social Platforms */}
                    <SocialShareToggle
                        platforms={socialPlatforms}
                        onToggle={handleTogglePlatform}
                    />

                    {/* Bottom Spacing */}
                    <View style={{ height: 100 }} />
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Bottom Action Buttons */}
            <View style={styles.bottomActions}>
                <TouchableOpacity
                    style={styles.saveDraftButton}
                    onPress={handleSaveDraft}
                    disabled={isUploading}
                >
                    <Text style={styles.saveDraftText}>Save draft</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.postButton,
                        (!mediaUri || isUploading) && styles.postButtonDisabled,
                    ]}
                    onPress={handlePost}
                    disabled={!mediaUri || isUploading}
                    activeOpacity={0.8}
                >
                    <Text style={styles.postButtonText}>
                        {isUploading ? 'Posting...' : 'Post on social'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.light.background,
    },
    flex: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    headerButton: {
        fontSize: 24,
        color: AppColors.neutral.gray900,
        width: 40,
    },
    headerTitle: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
    },
    reviewButton: {
        fontSize: Typography.fontSize.base,
        color: AppColors.primary.main,
        width: 60,
        textAlign: 'right',
    },
    reviewButtonDisabled: {
        color: AppColors.neutral.gray400,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.base,
        paddingTop: Spacing.base,
    },
    changeCoverButton: {
        alignSelf: 'center',
        marginBottom: Spacing.lg,
        marginTop: -Spacing.base,
    },
    changeCoverText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
        fontWeight: Typography.fontWeight.medium,
    },
    inputGroup: {
        marginBottom: Spacing.base,
    },
    label: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray900,
        marginBottom: Spacing.xs,
    },
    input: {
        backgroundColor: AppColors.neutral.gray50,
        borderRadius: 8,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
    textArea: {
        minHeight: 100,
        paddingTop: Spacing.base,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
        marginBottom: Spacing.base,
    },
    actionLabel: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
    actionRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionValue: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
        marginRight: Spacing.xs,
    },
    actionArrow: {
        fontSize: 20,
        color: AppColors.neutral.gray400,
    },
    commentsSection: {
        marginBottom: Spacing.base,
    },
    bottomActions: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        paddingBottom: Platform.OS === 'ios' ? Spacing.base : Spacing.base,
        borderTopWidth: 1,
        borderTopColor: AppColors.neutral.gray100,
        backgroundColor: AppColors.light.background,
        gap: Spacing.sm,
    },
    saveDraftButton: {
        flex: 1,
        backgroundColor: AppColors.light.background,
        borderWidth: 1,
        borderColor: AppColors.neutral.gray300,
        borderRadius: 24,
        paddingVertical: Spacing.base,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveDraftText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray700,
        fontWeight: Typography.fontWeight.medium,
    },
    postButton: {
        flex: 1.5,
        backgroundColor: AppColors.primary.main,
        borderRadius: 24,
        paddingVertical: Spacing.base,
        alignItems: 'center',
        justifyContent: 'center',
    },
    postButtonDisabled: {
        backgroundColor: AppColors.neutral.gray300,
    },
    postButtonText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.light.background,
        fontWeight: Typography.fontWeight.semiBold,
    },
});
