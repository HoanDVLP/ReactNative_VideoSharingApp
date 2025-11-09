/**
 * Followers/Following Screen
 * Hiển thị danh sách người theo dõi và đang theo dõi
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { userService } from '@/src/services/userService';

interface FollowUser {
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

export default function FollowersScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const userId = params.userId as string;
    const userName = params.userName as string;
    const initialTab = (params.tab as string) || 'followers';

    const [activeTab, setActiveTab] = useState<'followers' | 'following'>(
        initialTab as 'followers' | 'following',
    );
    const [followers, setFollowers] = useState<FollowUser[]>([]);
    const [following, setFollowing] = useState<FollowUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId]);

    const loadData = async () => {
        if (!userId) return;

        try {
            setLoading(true);

            // Load both followers and following
            const [followersRes, followingRes] = await Promise.all([
                userService.getFollowers(userId),
                userService.getFollowing(userId),
            ]);

            if (followersRes.success && followersRes.data) {
                console.log('📊 Followers data:', followersRes.data.users);
                setFollowers(followersRes.data.users);
            }

            if (followingRes.success && followingRes.data) {
                console.log('📊 Following data:', followingRes.data.users);
                setFollowing(followingRes.data.users);
            }

            // Update following status
            const following = new Set<string>();
            [
                ...(followersRes.data?.users || []),
                ...(followingRes.data?.users || []),
            ].forEach((user) => {
                if (user.isFollowing) {
                    console.log(
                        '✅ User is following:',
                        user.username,
                        user.id,
                    );
                    following.add(user.id);
                } else {
                    console.log(
                        '❌ User not following:',
                        user.username,
                        user.id,
                    );
                }
            });
            console.log('🎯 Following IDs set:', following);
            setFollowingIds(following);
        } catch (error) {
            console.error('Error loading followers/following:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollowToggle = async (targetUserId: string) => {
        try {
            const isFollowing = followingIds.has(targetUserId);

            // Call API first
            if (isFollowing) {
                await userService.unfollowUser(targetUserId);
            } else {
                await userService.followUser(targetUserId);
            }

            // Update state after successful API call
            const newFollowingIds = new Set(followingIds);
            if (isFollowing) {
                newFollowingIds.delete(targetUserId);
            } else {
                newFollowingIds.add(targetUserId);
            }
            setFollowingIds(newFollowingIds);

            // Update user in lists
            const updateUser = (user: FollowUser) =>
                user.id === targetUserId
                    ? {
                          ...user,
                          isFollowing: !isFollowing,
                          followersCount: isFollowing
                              ? user.followersCount - 1
                              : user.followersCount + 1,
                      }
                    : user;

            setFollowers((prev) => prev.map(updateUser));
            setFollowing((prev) => prev.map(updateUser));

            // Reload data to get fresh counts
            await loadData();
        } catch (error) {
            console.error('Follow toggle error:', error);
        }
    };

    const renderUserItem = ({ item }: { item: FollowUser }) => {
        const isFollowing = followingIds.has(item.id);

        return (
            <TouchableOpacity
                style={styles.userItem}
                onPress={() => router.push(`/user-profile?userId=${item.id}`)}
            >
                <View style={styles.userInfo}>
                    {item.avatar &&
                    (item.avatar.startsWith('http://') ||
                        item.avatar.startsWith('https://')) ? (
                        <Image
                            source={{ uri: item.avatar }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                            <Text style={styles.avatarText}>
                                {item.avatar &&
                                decodeURIComponent(item.avatar).length < 3
                                    ? decodeURIComponent(item.avatar)
                                    : item.username?.[0]?.toUpperCase()}
                            </Text>
                        </View>
                    )}

                    <View style={styles.userDetails}>
                        <View style={styles.userNameRow}>
                            <Text style={styles.username} numberOfLines={1}>
                                {item.username}
                            </Text>
                            {item.verified && (
                                <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color="#1da1f2"
                                />
                            )}
                        </View>
                        <Text style={styles.fullName} numberOfLines={1}>
                            {item.fullName}
                        </Text>
                        {item.bio && (
                            <Text style={styles.bio} numberOfLines={2}>
                                {item.bio}
                            </Text>
                        )}
                    </View>
                </View>

                <TouchableOpacity
                    style={[
                        styles.followButton,
                        isFollowing && styles.followingButton,
                    ]}
                    onPress={(e) => {
                        e.stopPropagation();
                        handleFollowToggle(item.id);
                    }}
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
            </TouchableOpacity>
        );
    };

    const currentList = activeTab === 'followers' ? followers : following;

    // Don't render until we have userId
    if (!userId) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <StatusBar style="dark" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons name="chevron-back" size={24} color="#000" />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>{userName || 'User'}</Text>
                </View>

                <View style={styles.headerRight} />
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'followers' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('followers')}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'followers' && styles.activeTabText,
                        ]}
                    >
                        {followers?.length || 0} followers
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'following' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('following')}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'following' && styles.activeTabText,
                        ]}
                    >
                        {following?.length || 0} following
                    </Text>
                </TouchableOpacity>
            </View>

            {/* User List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            ) : (
                <FlatList
                    data={currentList}
                    renderItem={renderUserItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons
                                name="people-outline"
                                size={64}
                                color="#ccc"
                            />
                            <Text style={styles.emptyText}>
                                {activeTab === 'followers'
                                    ? 'No followers yet'
                                    : 'Not following anyone yet'}
                            </Text>
                        </View>
                    }
                />
            )}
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
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    backButton: {
        padding: 4,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    headerRight: {
        width: 32,
    },
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    tab: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center',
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
        color: '#000',
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        flexGrow: 1,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    userInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarPlaceholder: {
        backgroundColor: '#fe2c55',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    userDetails: {
        flex: 1,
        marginLeft: 12,
    },
    userNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    fullName: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    bio: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    followButton: {
        paddingHorizontal: 24,
        paddingVertical: 8,
        borderRadius: 4,
        backgroundColor: '#1da1f2',
        minWidth: 100,
        alignItems: 'center',
    },
    followingButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    followButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    followingButtonText: {
        color: '#000',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 16,
    },
});
