/**
 * User Profile Screen
 * Màn hình xem profile của user khác
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Image,
    FlatList,
    Dimensions,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Spacing } from '@/src/constants/theme';
import { userService } from '@/src/services/userService';
import type { Video } from '@/src/types';

const { width } = Dimensions.get('window');
const VIDEO_ITEM_WIDTH = (width - 4) / 3;

type TabType = 'videos' | 'liked';

export default function UserProfileScreen() {
    const router = useRouter();
    const { userId } = useLocalSearchParams<{ userId: string }>();
    const [activeTab, setActiveTab] = useState<TabType>('videos');
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingVideos, setLoadingVideos] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (userId) {
            loadUserProfile();
        }
    }, [userId]);

    useEffect(() => {
        if (currentUser) {
            loadVideos();
        }
    }, [currentUser, activeTab]);

    const loadUserProfile = async () => {
        try {
            setLoading(true);
            console.log('🔄 Loading user profile for userId:', userId);
            const response = await userService.getUserProfile(userId!);
            console.log(
                '👤 User profile response:',
                JSON.stringify(response, null, 2),
            );

            if (response.success && response.data) {
                setCurrentUser(response.data.user as any);
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            // Reload user profile
            await loadUserProfile();
            // Reload videos
            await loadVideos();
        } catch (error) {
            console.error('Error refreshing:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const loadVideos = async () => {
        if (!currentUser?._id) {
            console.log('❌ No currentUser._id');
            return;
        }

        try {
            setLoadingVideos(true);
            let response;

            console.log(`🔄 Loading ${activeTab} for user:`, currentUser._id);

            if (activeTab === 'videos') {
                response = await userService.getUserVideos(currentUser._id);
            } else {
                response = await userService.getLikedVideos(currentUser._id);
            }

            console.log(
                `✅ Response for ${activeTab}:`,
                JSON.stringify(response, null, 2),
            );

            if (response?.success && response.data) {
                const loadedVideos = response.data.videos || [];
                console.log(`📹 Loaded ${loadedVideos.length} ${activeTab}`);
                console.log(
                    `📹 First video:`,
                    JSON.stringify(loadedVideos[0], null, 2),
                );
                setVideos(loadedVideos);
            } else {
                console.log(`⚠️ No data in response for ${activeTab}`);
                console.log(
                    `⚠️ Response object:`,
                    JSON.stringify(response, null, 2),
                );
                setVideos([]);
            }
        } catch (error) {
            console.error(`❌ Error loading ${activeTab}:`, error);
            setVideos([]);
        } finally {
            setLoadingVideos(false);
        }
    };

    const handleFollowToggle = async () => {
        if (!currentUser) return;

        try {
            const wasFollowing = currentUser.isFollowing || false;

            // Optimistic update
            setCurrentUser({
                ...currentUser,
                isFollowing: !wasFollowing,
                followersCount: wasFollowing
                    ? currentUser.followersCount - 1
                    : currentUser.followersCount + 1,
            });

            if (wasFollowing) {
                await userService.unfollowUser(currentUser._id);
            } else {
                await userService.followUser(currentUser._id);
            }

            // Reload user profile to get fresh data from server
            await loadUserProfile();
        } catch (error) {
            console.error('Follow error:', error);
            // Revert on error
            if (currentUser) {
                setCurrentUser({
                    ...currentUser,
                    isFollowing: !(currentUser.isFollowing || false),
                    followersCount: currentUser.isFollowing
                        ? currentUser.followersCount - 1
                        : currentUser.followersCount + 1,
                });
            }
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const renderVideoItem = ({ item }: { item: Video }) => (
        <TouchableOpacity
            style={styles.videoItem}
            onPress={() => router.push('/(tabs)/video-feed')}
        >
            <Image
                source={{ uri: item.thumbnailUrl }}
                style={styles.videoThumbnail}
                resizeMode="cover"
            />
            <View style={styles.videoOverlay}>
                <View style={styles.videoStats}>
                    <Ionicons name="play" size={16} color="#fff" />
                    <Text style={styles.videoViewsText}>
                        {formatNumber(item.viewsCount || 0)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            </SafeAreaView>
        );
    }

    if (!currentUser) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={28} color="#000" />
                    </TouchableOpacity>
                </View>
                <View style={styles.loadingContainer}>
                    <Text style={styles.errorText}>User not found</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>@{currentUser.username}</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#fe2c55']}
                        tintColor="#fe2c55"
                    />
                }
            >
                {/* Profile Info */}
                <View style={styles.avatarContainer}>
                    {currentUser.avatar &&
                    (currentUser.avatar.startsWith('http://') ||
                        currentUser.avatar.startsWith('https://')) ? (
                        <Image
                            source={{ uri: currentUser.avatar }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                            <Text style={styles.avatarText}>
                                {currentUser.avatar &&
                                decodeURIComponent(currentUser.avatar).length <
                                    3
                                    ? decodeURIComponent(currentUser.avatar)
                                    : currentUser.username?.[0]?.toUpperCase()}
                            </Text>
                        </View>
                    )}

                    <Text style={styles.name}>
                        {currentUser.fullName || currentUser.username}
                    </Text>

                    {/* Stats */}
                    <View style={styles.statsContainer}>
                        <TouchableOpacity
                            style={styles.statItem}
                            onPress={() =>
                                router.push(
                                    `/followers?userId=${currentUser._id}&userName=${currentUser.username}&tab=following`,
                                )
                            }
                        >
                            <Text style={styles.statValue}>
                                {currentUser.followingCount ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Following</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.statItem}
                            onPress={() =>
                                router.push(
                                    `/followers?userId=${currentUser._id}&userName=${currentUser.username}&tab=followers`,
                                )
                            }
                        >
                            <Text style={styles.statValue}>
                                {currentUser.followersCount ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Followers</Text>
                        </TouchableOpacity>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>
                                {currentUser.likesCount ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Likes</Text>
                        </View>
                    </View>

                    {currentUser.bio && (
                        <Text style={styles.bio}>{currentUser.bio}</Text>
                    )}

                    {/* Follow Button */}
                    <TouchableOpacity
                        style={[
                            styles.followButton,
                            currentUser.isFollowing && styles.followingButton,
                        ]}
                        onPress={handleFollowToggle}
                    >
                        <Text
                            style={[
                                styles.followButtonText,
                                currentUser.isFollowing &&
                                    styles.followingButtonText,
                            ]}
                        >
                            {currentUser.isFollowing ? 'Following' : 'Follow'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === 'videos' && styles.activeTab,
                        ]}
                        onPress={() => setActiveTab('videos')}
                    >
                        <Ionicons
                            name="play"
                            size={20}
                            color={activeTab === 'videos' ? '#fe2c55' : '#666'}
                        />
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
                        <Ionicons
                            name="heart"
                            size={20}
                            color={activeTab === 'liked' ? '#fe2c55' : '#666'}
                        />
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === 'liked' && styles.activeTabText,
                            ]}
                        >
                            Liked
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Videos Grid */}
                {loadingVideos ? (
                    <View style={styles.loadingVideosContainer}>
                        <ActivityIndicator size="large" color="#fe2c55" />
                    </View>
                ) : videos.length > 0 ? (
                    <FlatList
                        data={videos}
                        renderItem={renderVideoItem}
                        keyExtractor={(item) => item.id}
                        numColumns={3}
                        scrollEnabled={false}
                        columnWrapperStyle={styles.videoRow}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons
                            name={
                                activeTab === 'videos'
                                    ? 'videocam-outline'
                                    : 'heart-outline'
                            }
                            size={64}
                            color="#ccc"
                        />
                        <Text style={styles.emptyText}>
                            {activeTab === 'videos'
                                ? 'No videos yet'
                                : 'No liked videos yet'}
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    searchButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    editProfileText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fe2c55',
    },
    profileSection: {
        alignItems: 'center',
        paddingVertical: Spacing.lg,
        paddingHorizontal: Spacing.md,
    },
    avatarContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        backgroundColor: '#fe2c55',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    name: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: Spacing.xs,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
        gap: Spacing.xl,
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    statLabel: {
        fontSize: 13,
        color: '#666',
        marginTop: 2,
    },
    bio: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: Spacing.md,
        marginBottom: Spacing.sm,
    },
    followButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: 60,
        paddingVertical: 12,
        borderRadius: 4,
        marginTop: Spacing.md,
    },
    followingButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    followButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        textAlign: 'center',
    },
    followingButtonText: {
        color: '#000',
    },
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        gap: 6,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#fe2c55',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666',
    },
    activeTabText: {
        color: '#fe2c55',
        fontWeight: '600',
    },
    videoRow: {
        gap: 2,
    },
    videoItem: {
        width: VIDEO_ITEM_WIDTH,
        height: VIDEO_ITEM_WIDTH * 1.5,
        marginBottom: 2,
        position: 'relative',
    },
    videoThumbnail: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f0f0f0',
    },
    videoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 8,
    },
    videoStats: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    videoViewsText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 3,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingVideosContainer: {
        paddingVertical: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#999',
        marginBottom: 16,
    },
    emptyContainer: {
        paddingVertical: 60,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 16,
        fontWeight: '600',
    },
    emptySubText: {
        fontSize: 14,
        color: '#ccc',
        marginTop: 8,
    },
});
