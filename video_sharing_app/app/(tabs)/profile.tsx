/**
 * Profile Screen
 * Màn hình profile cá nhân
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Image,
    FlatList,
    Dimensions,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '@/src/components/common';
import { Spacing, BorderRadius } from '@/src/constants/theme';
import { authService } from '@/src/services/authService';
import { userService } from '@/src/services/userService';
import type { User } from '@/src/services/authService';
import type { Video } from '@/src/types';

const { width } = Dimensions.get('window');
const VIDEO_ITEM_WIDTH = (width - 4) / 3;

type TabType = 'videos' | 'images' | 'liked';

export default function ProfileScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('videos');
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingVideos, setLoadingVideos] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        // Check and clear invalid cache on mount
        const checkAndClearCache = async () => {
            try {
                const stored = await AsyncStorage.getItem('user_data');
                if (stored) {
                    const user = JSON.parse(stored);
                    console.log('📦 Stored user:', user);
                    if (user._id === 'me' || !user._id) {
                        console.warn('🧹 Clearing invalid cache!');
                        await AsyncStorage.clear(); // Clear all to be safe
                        console.log('✅ Cache cleared, reloading...');
                        // Force reload from backend
                    }
                }
            } catch (e) {
                console.error('Error checking cache:', e);
            }
        };
        checkAndClearCache().then(() => loadUser());
    }, []);

    // Refresh khi focus vào tab (sau khi upload)
    useFocusEffect(
        React.useCallback(() => {
            if (currentUser) {
                console.log('🔄 Profile tab focused, refreshing videos...');
                loadVideos();
            }
        }, [currentUser, activeTab]),
    );

    useEffect(() => {
        if (currentUser) {
            loadVideos();
        }
    }, [currentUser, activeTab]);

    const loadUser = async () => {
        try {
            // Always fetch fresh user data from backend on mount
            console.log('🔄 Fetching fresh user data from backend...');
            const freshUser = await authService.getCurrentUser();
            console.log(
                '👤 Fresh user from backend:',
                JSON.stringify(freshUser, null, 2),
            );
            if (freshUser) {
                setCurrentUser(freshUser);
            }
        } catch (error) {
            console.error('Error loading user:', error);
            // Fallback to stored user if API fails
            try {
                const storedUser = await authService.getStoredUser();
                // Only use stored user if it has valid _id
                if (storedUser && storedUser._id && storedUser._id !== 'me') {
                    setCurrentUser(storedUser);
                } else {
                    console.error('❌ Invalid stored user, clearing cache...');
                    await AsyncStorage.clear();
                }
            } catch (e) {
                console.error('Error loading stored user:', e);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            // Reload user from backend to get fresh stats
            const freshUser = await authService.getCurrentUser();
            if (freshUser) {
                setCurrentUser(freshUser);
            }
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

            switch (activeTab) {
                case 'videos':
                    response = await userService.getUserVideos(currentUser._id);
                    console.log(
                        `🔍 [VIDEOS] Raw response:`,
                        response?.data?.videos?.length,
                        'videos',
                    );
                    if (response?.success && response.data?.videos) {
                        console.log(
                            `🔍 [VIDEOS] Durations:`,
                            response.data.videos.map((v) => ({
                                title: v.title,
                                duration: v.duration,
                            })),
                        );
                        // Temporarily show ALL videos (no filter) for debugging
                        // TODO: Re-enable filter after checking durations
                        // const videos = response.data.videos.filter(v => v.duration > 0);
                    }
                    break;
                case 'images':
                    // Load user's videos and filter images (duration = 0)
                    response = await userService.getUserVideos(currentUser._id);
                    console.log(
                        `🔍 [IMAGES] Raw response:`,
                        response?.data?.videos?.length,
                        'videos',
                    );
                    if (response?.success && response.data?.videos) {
                        console.log(
                            `🔍 [IMAGES] Durations:`,
                            response.data.videos.map((v) => ({
                                title: v.title,
                                duration: v.duration,
                            })),
                        );
                        // Filter only images (videos with duration = 0)
                        const images = response.data.videos.filter(
                            (v) => v.duration === 0,
                        );
                        console.log(
                            `🔍 [IMAGES] Filtered ${images.length} images from ${response.data.videos.length} total`,
                        );
                        response = {
                            ...response,
                            data: {
                                ...response.data,
                                videos: images,
                            },
                        };
                    }
                    break;
                case 'liked':
                    response = await userService.getLikedVideos(
                        currentUser._id,
                    );
                    break;
                default:
                    response = await userService.getUserVideos(currentUser._id);
            }

            console.log(`✅ Response for ${activeTab}:`, response);

            if (response?.success && response.data) {
                const loadedVideos = response.data.videos || [];
                console.log(`📹 Loaded ${loadedVideos.length} ${activeTab}`);
                setVideos(loadedVideos);
            } else {
                console.log(`⚠️ No data in response for ${activeTab}`);
                setVideos([]);
            }
        } catch (error) {
            console.error(`❌ Error loading ${activeTab}:`, error);
            setVideos([]);
        } finally {
            setLoadingVideos(false);
        }
    };

    const handleEditProfile = () => {
        router.push('/edit-profile');
    };

    const handleMenu = () => {
        Alert.alert('Menu', 'Select an option', [
            {
                text: 'Clear Cache & Logout',
                onPress: async () => {
                    try {
                        await AsyncStorage.clear();
                        await authService.logout();
                        Alert.alert(
                            'Success',
                            'Cache cleared! Please login again.',
                        );
                        router.replace('/login');
                    } catch (error) {
                        console.error('Clear cache error:', error);
                    }
                },
            },
            {
                text: 'Settings',
                onPress: () => Alert.alert('Settings', 'Coming soon!'),
            },
            {
                text: 'Privacy',
                onPress: () => Alert.alert('Privacy', 'Coming soon!'),
            },
            {
                text: 'Help',
                onPress: () => Alert.alert('Help', 'Coming soon!'),
            },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: handleLogout,
            },
            {
                text: 'Cancel',
                style: 'cancel',
            },
        ]);
    };

    const handleLogout = async () => {
        try {
            await authService.logout();
            router.replace('/login');
        } catch (error) {
            console.error('Logout error:', error);
            Alert.alert('Error', 'Failed to logout');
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
            onPress={() => {
                // Navigate to video feed with this specific video
                router.push({
                    pathname: '/(tabs)/video-feed',
                    params: { videoId: item.id },
                });
            }}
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
                <View style={styles.loadingContainer}>
                    <Text style={styles.errorText}>User not found</Text>
                    <Button
                        title="Login"
                        onPress={() => router.replace('/login')}
                    />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={handleMenu}>
                        <Ionicons name="menu-outline" size={28} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.push('/search-users')}
                        style={styles.searchButton}
                    >
                        <Ionicons
                            name="person-add-outline"
                            size={24}
                            color="#000"
                        />
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={handleEditProfile}>
                    <Text style={styles.editProfileText}>Edit Profile</Text>
                </TouchableOpacity>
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
                <View style={styles.profileSection}>
                    <View style={styles.avatarContainer}>
                        {currentUser.avatar &&
                        (currentUser.avatar.startsWith('http://') ||
                            currentUser.avatar.startsWith('https://')) ? (
                            <Image
                                source={{ uri: currentUser.avatar }}
                                style={styles.avatar}
                            />
                        ) : (
                            <View
                                style={[
                                    styles.avatar,
                                    styles.avatarPlaceholder,
                                ]}
                            >
                                <Text style={styles.avatarText}>
                                    {currentUser.avatar &&
                                    decodeURIComponent(currentUser.avatar)
                                        .length <= 2
                                        ? decodeURIComponent(currentUser.avatar)
                                        : currentUser.username?.[0]?.toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.name}>
                        {currentUser.fullName || currentUser.username}
                    </Text>

                    {/* Stats */}
                    <View style={styles.statsContainer}>
                        <TouchableOpacity
                            style={styles.statItem}
                            onPress={() => {
                                console.log(
                                    '👆 Following clicked, userId:',
                                    currentUser._id,
                                );
                                if (
                                    !currentUser._id ||
                                    currentUser._id === 'me'
                                ) {
                                    console.error(
                                        '❌ Invalid userId:',
                                        currentUser._id,
                                    );
                                    return;
                                }
                                router.push(
                                    `/followers?userId=${currentUser._id}&userName=${currentUser.username}&tab=following`,
                                );
                            }}
                        >
                            <Text style={styles.statValue}>
                                {currentUser.followingCount ?? 0}
                            </Text>
                            <Text style={styles.statLabel}>Following</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.statItem}
                            onPress={() => {
                                console.log(
                                    '👆 Followers clicked, userId:',
                                    currentUser._id,
                                );
                                if (
                                    !currentUser._id ||
                                    currentUser._id === 'me'
                                ) {
                                    console.error(
                                        '❌ Invalid userId:',
                                        currentUser._id,
                                    );
                                    return;
                                }
                                router.push(
                                    `/followers?userId=${currentUser._id}&userName=${currentUser.username}&tab=followers`,
                                );
                            }}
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
                            <Text style={styles.statLabel}>Like</Text>
                        </View>
                    </View>

                    {/* Không cần Edit Profile Button ở đây nữa */}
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
                            My Videos
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === 'images' && styles.activeTab,
                        ]}
                        onPress={() => setActiveTab('images')}
                    >
                        <Ionicons
                            name="images"
                            size={20}
                            color={activeTab === 'images' ? '#fe2c55' : '#666'}
                        />
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === 'images' && styles.activeTabText,
                            ]}
                        >
                            My Images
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
                                    : activeTab === 'images'
                                    ? 'images-outline'
                                    : 'heart-outline'
                            }
                            size={64}
                            color="#ccc"
                        />
                        <Text style={styles.emptyText}>
                            {activeTab === 'videos'
                                ? 'No videos yet'
                                : activeTab === 'images'
                                ? 'No saved videos'
                                : 'No liked videos yet'}
                        </Text>
                        <Text style={styles.emptySubText}>
                            {activeTab === 'videos'
                                ? 'Upload your first video'
                                : activeTab === 'images'
                                ? 'Save videos to watch later'
                                : 'Like videos to see them here'}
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
        marginBottom: Spacing.md,
        alignItems: 'center',
        justifyContent: 'center',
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
