/**
 * Profile Screen
 * Trang profile của user với data từ backend API
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    FlatList,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';
import { type User, type Video } from '@/src/types';
import { userService } from '@/src/services/userService';
import { Avatar } from '@/src/components/common';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const VIDEO_ITEM_SIZE = SCREEN_WIDTH / 3 - 2;

interface ProfileScreenProps {
    userId: string; // ID của user cần xem profile
    currentUserId?: string; // ID của user đang login
}

type TabType = 'videos' | 'liked' | 'saved';

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
    userId,
    currentUserId,
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [videos, setVideos] = useState<Video[]>([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('videos');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingVideos, setLoadingVideos] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isOwnProfile = userId === currentUserId;

    // Fetch user profile
    const fetchUserProfile = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await userService.getUserProfile(userId);

            if (response.success && response.data) {
                setUser(response.data.user);
                setIsFollowing(response.data.isFollowing);
            } else {
                setError(response.error || 'Failed to load profile');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            console.error('Error fetching profile:', err);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    // Fetch videos based on active tab
    const fetchVideos = useCallback(async () => {
        try {
            setLoadingVideos(true);
            let response;

            switch (activeTab) {
                case 'videos':
                    response = await userService.getUserVideos(userId);
                    break;
                case 'liked':
                    response = await userService.getLikedVideos(userId);
                    break;
                case 'saved':
                    response = await userService.getSavedVideos(userId);
                    break;
            }

            if (response.success && response.data) {
                setVideos(response.data.videos);
            }
        } catch (err) {
            console.error('Error fetching videos:', err);
        } finally {
            setLoadingVideos(false);
        }
    }, [userId, activeTab]);

    useEffect(() => {
        fetchUserProfile();
    }, [fetchUserProfile]);

    useEffect(() => {
        if (user) {
            fetchVideos();
        }
    }, [user, activeTab, fetchVideos]);

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchUserProfile(), fetchVideos()]);
        setRefreshing(false);
    };

    const handleFollowToggle = async () => {
        if (!user) return;

        try {
            const response = isFollowing
                ? await userService.unfollowUser(userId)
                : await userService.followUser(userId);

            if (response.success) {
                setIsFollowing(!isFollowing);
                // Update followers count
                setUser({
                    ...user,
                    followersCount: isFollowing
                        ? user.followersCount - 1
                        : user.followersCount + 1,
                });
            }
        } catch (err) {
            console.error('Error toggling follow:', err);
        }
    };

    const renderVideoItem = ({ item }: { item: Video }) => (
        <TouchableOpacity style={styles.videoItem}>
            <Image
                source={{ uri: item.thumbnail }}
                style={styles.videoThumbnail}
            />
            <View style={styles.videoOverlay}>
                <Text style={styles.videoViews}>
                    👁️ {formatCount(item.viewsCount)}
                </Text>
            </View>
        </TouchableOpacity>
    );

    const formatCount = (count: number): string => {
        if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
        if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
        return count.toString();
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator
                    size="large"
                    color={AppColors.primary.main}
                />
            </View>
        );
    }

    if (error || !user) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>
                    {error || 'User not found'}
                </Text>
                <TouchableOpacity
                    style={styles.retryButton}
                    onPress={fetchUserProfile}
                >
                    <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <Avatar uri={user.avatar} size="xl" />

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                            {formatCount(user.followingCount)}
                        </Text>
                        <Text style={styles.statLabel}>Following</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                            {formatCount(user.followersCount)}
                        </Text>
                        <Text style={styles.statLabel}>Followers</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                            {formatCount(user.likesCount)}
                        </Text>
                        <Text style={styles.statLabel}>Likes</Text>
                    </View>
                </View>
            </View>

            {/* User Info */}
            <View style={styles.userInfo}>
                <Text style={styles.fullName}>{user.fullName}</Text>
                <Text style={styles.username}>@{user.username}</Text>
                {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
                {user.website && (
                    <Text style={styles.website}>{user.website}</Text>
                )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
                {isOwnProfile ? (
                    <TouchableOpacity style={styles.editButton}>
                        <Text style={styles.editButtonText}>Edit Profile</Text>
                    </TouchableOpacity>
                ) : (
                    <>
                        <TouchableOpacity
                            style={[
                                styles.followButton,
                                isFollowing && styles.followingButton,
                            ]}
                            onPress={handleFollowToggle}
                        >
                            <Text
                                style={[
                                    styles.followButtonText,
                                    isFollowing && styles.followingButtonText,
                                ]}
                            >
                                {isFollowing ? 'Following' : 'Follow'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.messageButton}>
                            <Text style={styles.messageButtonText}>
                                Message
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'videos' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('videos')}
                >
                    <Text style={styles.tabIcon}>🎬</Text>
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'videos' && styles.activeTabText,
                        ]}
                    >
                        Videos
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'liked' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('liked')}
                >
                    <Text style={styles.tabIcon}>❤️</Text>
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'liked' && styles.activeTabText,
                        ]}
                    >
                        Liked
                    </Text>
                </TouchableOpacity>

                {isOwnProfile && (
                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === 'saved' && styles.activeTab,
                        ]}
                        onPress={() => setActiveTab('saved')}
                    >
                        <Text style={styles.tabIcon}>🔖</Text>
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === 'saved' && styles.activeTabText,
                            ]}
                        >
                            Saved
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Videos Grid */}
            {loadingVideos ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={AppColors.primary.main}
                    />
                </View>
            ) : videos.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No videos yet</Text>
                </View>
            ) : (
                <FlatList
                    data={videos}
                    renderItem={renderVideoItem}
                    keyExtractor={(item) => item.id}
                    numColumns={3}
                    scrollEnabled={false}
                    contentContainerStyle={styles.videosGrid}
                />
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.neutral.white,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: AppColors.neutral.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        gap: Spacing.lg,
    },
    statsContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: Typography.fontSize['2xl'],
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.black,
    },
    statLabel: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray500,
        marginTop: Spacing.xs,
    },
    userInfo: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
    },
    fullName: {
        fontSize: Typography.fontSize.xl,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.black,
        marginBottom: Spacing.xs,
    },
    username: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray500,
        marginBottom: Spacing.sm,
    },
    bio: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.black,
        marginTop: Spacing.sm,
    },
    website: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
        marginTop: Spacing.xs,
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    editButton: {
        flex: 1,
        backgroundColor: AppColors.neutral.gray100,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    editButtonText: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.black,
    },
    followButton: {
        flex: 1,
        backgroundColor: AppColors.primary.main,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    followButtonText: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.white,
    },
    followingButton: {
        backgroundColor: AppColors.neutral.gray100,
    },
    followingButtonText: {
        color: AppColors.neutral.black,
    },
    messageButton: {
        flex: 1,
        backgroundColor: AppColors.neutral.gray100,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    messageButtonText: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.black,
    },
    tabs: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray200,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        gap: Spacing.xs,
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: AppColors.neutral.black,
    },
    tabIcon: {
        fontSize: 18,
    },
    tabText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray500,
    },
    activeTabText: {
        color: AppColors.neutral.black,
        fontWeight: Typography.fontWeight.semiBold,
    },
    videosGrid: {
        padding: 1,
    },
    videoItem: {
        width: VIDEO_ITEM_SIZE,
        height: VIDEO_ITEM_SIZE * 1.5,
        margin: 1,
        position: 'relative',
    },
    videoThumbnail: {
        width: '100%',
        height: '100%',
        backgroundColor: AppColors.neutral.gray200,
    },
    videoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.xs,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    videoViews: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.white,
        fontWeight: Typography.fontWeight.semiBold,
    },
    loadingContainer: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    emptyContainer: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray500,
    },
    errorText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.primary.main,
        marginBottom: Spacing.md,
    },
    retryButton: {
        backgroundColor: AppColors.primary.main,
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
    },
    retryText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.white,
        fontWeight: Typography.fontWeight.semiBold,
    },
});
