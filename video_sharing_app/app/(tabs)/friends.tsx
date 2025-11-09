/**
 * Friends Screen
 * Display mutual friends (users who follow each other)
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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, BorderRadius } from '@/src/constants/theme';
import { userService } from '@/src/services/userService';
import type { User } from '@/src/types';

interface FriendUser extends User {
    mutualFriendsCount?: number;
}

interface FollowingResponse {
    following: User[];
}

interface FollowersResponse {
    followers: User[];
}

export default function FriendsScreen() {
    const router = useRouter();
    const [friends, setFriends] = useState<FriendUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadFriends();
    }, []);

    const loadFriends = async () => {
        try {
            setLoading(true);
            setError(null);

            // Get current user's following and followers
            const [followingRes, followersRes] = await Promise.all([
                userService.getFollowing('me'),
                userService.getFollowers('me'),
            ]);

            if (followingRes.success && followersRes.success) {
                const followingData =
                    followingRes.data as unknown as FollowingResponse;
                const followersData =
                    followersRes.data as unknown as FollowersResponse;

                const following = followingData?.following || [];
                const followers = followersData?.followers || [];

                // Find mutual friends (users in both lists)
                const mutualFriends = following.filter((user: User) =>
                    followers.some((follower: User) => follower.id === user.id),
                );

                console.log('📊 Following:', following.length);
                console.log('📊 Followers:', followers.length);
                console.log('👥 Mutual Friends:', mutualFriends.length);

                setFriends(mutualFriends);
            } else {
                setError('Failed to load friends');
            }
        } catch (err) {
            console.error('Error loading friends:', err);
            setError('Failed to load friends');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadFriends();
    };

    const handleUserPress = (userId: string) => {
        router.push(`/user-profile?userId=${userId}`);
    };

    const formatFollowers = (count: number): string => {
        if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
        if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
        return count.toString();
    };

    const renderFriendItem = ({ item }: { item: FriendUser }) => (
        <TouchableOpacity
            style={styles.friendCard}
            onPress={() => handleUserPress(item.id)}
            activeOpacity={0.7}
        >
            <View style={styles.friendInfo}>
                {item.avatar ? (
                    <Image
                        source={{ uri: item.avatar }}
                        style={styles.avatar}
                    />
                ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]}>
                        <Text style={styles.avatarText}>
                            {item.username?.[0]?.toUpperCase() || 'U'}
                        </Text>
                    </View>
                )}
                <View style={styles.userDetails}>
                    <View style={styles.nameRow}>
                        <Text style={styles.username}>{item.username}</Text>
                        {item.verified && (
                            <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color="#3A86FF"
                            />
                        )}
                    </View>
                    {item.fullName && (
                        <Text style={styles.fullName}>{item.fullName}</Text>
                    )}
                    <Text style={styles.followersText}>
                        {formatFollowers(item.followersCount || 0)} followers
                    </Text>
                </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No Friends Yet</Text>
            <Text style={styles.emptySubtitle}>
                Follow users and have them follow you back to become friends
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Friends</Text>
                <Text style={styles.headerSubtitle}>
                    {friends.length}{' '}
                    {friends.length === 1 ? 'friend' : 'friends'}
                </Text>
            </View>

            {/* Content */}
            {loading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            ) : error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={loadFriends}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={friends}
                    renderItem={renderFriendItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={renderEmptyState}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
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
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#000',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    listContent: {
        padding: Spacing.md,
    },
    friendCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    friendInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        marginRight: Spacing.md,
    },
    avatarPlaceholder: {
        backgroundColor: '#fe2c55',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    userDetails: {
        flex: 1,
    },
    nameRow: {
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
    followersText: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#ff3b30',
        textAlign: 'center',
        marginBottom: 16,
    },
    retryButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: BorderRadius.md,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginTop: 8,
        paddingHorizontal: 40,
    },
});
