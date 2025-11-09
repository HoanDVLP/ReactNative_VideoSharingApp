/**
 * VideoCard Component
 * Card hiển thị video trong grid/list
 */

import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    type ViewStyle,
} from 'react-native';
import { type Video } from '@/src/types';
import {
    AppColors,
    Typography,
    BorderRadius,
    Spacing,
} from '@/src/constants/theme';
import { Avatar, Badge } from '../common';

interface VideoCardProps {
    video: Video;
    onPress?: () => void;
    style?: ViewStyle;
    showUser?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({
    video,
    onPress,
    style,
    showUser = true,
}) => {
    const formatViews = (views: number): string => {
        if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
        if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
        return views.toString();
    };

    return (
        <TouchableOpacity
            style={[styles.container, style]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* Thumbnail */}
            <View style={styles.thumbnailContainer}>
                <Image
                    source={{ uri: video.thumbnailUrl }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                />

                {/* Live badge */}
                {video.isLive && (
                    <View style={styles.liveBadge}>
                        <Badge label="LIVE" variant="error" size="sm" />
                    </View>
                )}

                {/* Views count */}
                <View style={styles.viewsContainer}>
                    <Text style={styles.viewsText}>
                        👁 {formatViews(video.viewsCount)}
                    </Text>
                </View>

                {/* User avatar overlay */}
                {showUser && (
                    <View style={styles.avatarOverlay}>
                        <Avatar uri={video.user.avatar} size="sm" showBorder />
                    </View>
                )}
            </View>

            {/* Content */}
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>
                    {video.title}
                </Text>
                {showUser && (
                    <Text style={styles.username} numberOfLines={1}>
                        {video.user.username}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.base,
    },
    thumbnailContainer: {
        position: 'relative',
        width: '100%',
        aspectRatio: 9 / 16,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        backgroundColor: AppColors.neutral.gray100,
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    liveBadge: {
        position: 'absolute',
        top: Spacing.sm,
        left: Spacing.sm,
    },
    viewsContainer: {
        position: 'absolute',
        bottom: Spacing.sm,
        left: Spacing.sm,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    viewsText: {
        color: AppColors.neutral.white,
        fontSize: Typography.fontSize.xs,
        fontWeight: Typography.fontWeight.medium,
    },
    avatarOverlay: {
        position: 'absolute',
        bottom: Spacing.sm,
        right: Spacing.sm,
    },
    content: {
        marginTop: Spacing.xs,
    },
    title: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray900,
        lineHeight: Typography.lineHeight.sm,
    },
    username: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray500,
        marginTop: 2,
    },
});
