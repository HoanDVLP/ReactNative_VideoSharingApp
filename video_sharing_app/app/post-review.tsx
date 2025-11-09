/**
 * Post Review Screen
 * Màn hình xem lại post trước khi đăng
 */

import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

export default function PostReviewScreen() {
    const params = useLocalSearchParams();
    const {
        mediaUri = '',
        title = '',
        description = '',
        hashtags = '[]',
    } = params;

    const parsedHashtags = JSON.parse(hashtags as string) as string[];

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.backButton}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Review Post</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Media Preview */}
                {mediaUri && (
                    <View style={styles.mediaContainer}>
                        <Image
                            source={{ uri: mediaUri as string }}
                            style={styles.media}
                            resizeMode="cover"
                        />
                    </View>
                )}

                {/* Post Information */}
                <View style={styles.infoContainer}>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Title</Text>
                        <Text style={styles.value}>{title}</Text>
                    </View>

                    {description && (
                        <View style={styles.infoRow}>
                            <Text style={styles.label}>Description</Text>
                            <Text style={styles.value}>{description}</Text>
                        </View>
                    )}

                    {parsedHashtags.length > 0 && (
                        <View style={styles.infoRow}>
                            <Text style={styles.label}>Hashtags</Text>
                            <View style={styles.tagsContainer}>
                                {parsedHashtags.map((tag, index) => (
                                    <View key={index} style={styles.tag}>
                                        <Text style={styles.tagText}>
                                            {tag}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.bottomActions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={() => {
                        // Navigate back and trigger post
                        router.back();
                    }}
                >
                    <Text style={styles.confirmButtonText}>Looks Good</Text>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    backButton: {
        fontSize: 32,
        color: AppColors.neutral.gray900,
        width: 40,
    },
    headerTitle: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: Spacing.xl,
    },
    mediaContainer: {
        width: '100%',
        aspectRatio: 9 / 16,
        backgroundColor: AppColors.neutral.gray100,
    },
    media: {
        width: '100%',
        height: '100%',
    },
    infoContainer: {
        paddingHorizontal: Spacing.base,
        paddingTop: Spacing.lg,
    },
    infoRow: {
        marginBottom: Spacing.lg,
    },
    label: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray600,
        marginBottom: Spacing.xs,
    },
    value: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
        lineHeight: 24,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
    },
    tag: {
        backgroundColor: AppColors.primary.light,
        borderRadius: 16,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.xs,
    },
    tagText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
    },
    bottomActions: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderTopWidth: 1,
        borderTopColor: AppColors.neutral.gray100,
        gap: Spacing.sm,
    },
    editButton: {
        flex: 1,
        backgroundColor: AppColors.light.background,
        borderWidth: 1,
        borderColor: AppColors.neutral.gray300,
        borderRadius: 24,
        paddingVertical: Spacing.base,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editButtonText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray700,
        fontWeight: Typography.fontWeight.medium,
    },
    confirmButton: {
        flex: 1,
        backgroundColor: AppColors.primary.main,
        borderRadius: 24,
        paddingVertical: Spacing.base,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmButtonText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.light.background,
        fontWeight: Typography.fontWeight.semiBold,
    },
});
