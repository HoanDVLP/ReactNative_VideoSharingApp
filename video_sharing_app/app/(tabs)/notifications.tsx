/**
 * Notifications/Friends Screen
 * Màn hình bạn bè (những người follow lẫn nhau)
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
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Spacing } from '@/src/constants/theme';
import { authService } from '@/src/services/authService';
import { userService } from '@/src/services/userService';

interface Friend {
    id: string;
    username: string;
    fullName: string;
    avatar?: string;
    bio?: string;
    verified: boolean;
}

export default function NotificationsScreen() {
    const router = useRouter();
    const [friends, setFriends] = useState<Friend[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        loadFriends();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadFriends = async () => {
        try {
            setLoading(true);
            setError(false);

            // Get current user but DON'T call API yet - just get from cache first
            let currentUser: any = null;

            try {
                // Check stored data first
                const storedData = await AsyncStorage.getItem('user_data');
                if (storedData) {
                    currentUser = JSON.parse(storedData);
                    console.log('📦 Stored user data:', currentUser);
                }
            } catch (e) {
                console.error('Error reading stored data:', e);
            }

            // If no stored data or invalid, try to get from API
            if (!currentUser) {
                console.log('No stored user, calling API...');
                currentUser = await authService.getCurrentUser();
            }

            console.log('🔍 Final user ID:', currentUser?._id);

            // Validate user ID BEFORE making any API calls
            if (
                !currentUser?._id ||
                currentUser._id === 'me' ||
                typeof currentUser._id !== 'string' ||
                currentUser._id.length < 10
            ) {
                console.error(
                    '❌ INVALID USER ID - STOPPING HERE:',
                    currentUser?._id,
                );

                // Clear everything and redirect
                await AsyncStorage.clear();
                setLoading(false);
                setError(false); // Don't show error, just redirect

                Alert.alert('Session Expired', 'Please login again', [
                    {
                        text: 'OK',
                        onPress: () => {
                            router.replace('/login');
                        },
                    },
                ]);

                // IMPORTANT: Stop execution here
                throw new Error('Invalid user session');
            } // Get followers and following
            console.log('📞 Calling API with userId:', currentUser._id);
            const [followersRes, followingRes] = await Promise.all([
                userService.getFollowers(currentUser._id),
                userService.getFollowing(currentUser._id),
            ]);

            console.log('✅ API Response - Followers:', followersRes);
            console.log('✅ API Response - Following:', followingRes);

            // Find mutual friends (people who follow you AND you follow them)
            const followers = followersRes.data?.users || [];
            const following = followingRes.data?.users || [];

            console.log(
                `📊 Found ${followers.length} followers, ${following.length} following`,
            );

            const followingIds = new Set(following.map((u) => u.id));
            const mutualFriends = followers.filter((follower) =>
                followingIds.has(follower.id),
            );

            console.log(`👥 Mutual friends: ${mutualFriends.length}`);
            setFriends(mutualFriends);
        } catch (err) {
            console.error('❌ Error loading friends:', err);
            console.error('❌ Error details:', JSON.stringify(err, null, 2));
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    const renderFriendItem = ({ item }: { item: Friend }) => (
        <TouchableOpacity
            style={styles.friendItem}
            onPress={() => router.push(`/user-profile?userId=${item.id}`)}
        >
            {item.avatar &&
            (item.avatar.startsWith('http://') ||
                item.avatar.startsWith('https://')) ? (
                <Image source={{ uri: item.avatar }} style={styles.avatar} />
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

            <View style={styles.friendInfo}>
                <View style={styles.nameRow}>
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
                    <Text style={styles.bio} numberOfLines={1}>
                        {item.bio}
                    </Text>
                )}
            </View>

            <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Friends</Text>
                    <Text style={styles.subtitle}>0 friends</Text>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar style="dark" />
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Friends</Text>
                    <Text style={styles.subtitle}>0 friends</Text>
                </View>
                <View style={styles.emptyContainer}>
                    <Text style={styles.errorText}>Failed to load friends</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={loadFriends}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Friends</Text>
                <Text style={styles.subtitle}>{friends.length} friends</Text>
            </View>

            {friends.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.icon}>👥</Text>
                    <Text style={styles.emptyTitle}>No friends yet</Text>
                    <Text style={styles.emptyDescription}>
                        Friends are people who follow you and you follow them
                        back
                    </Text>
                    <TouchableOpacity
                        style={styles.findFriendsButton}
                        onPress={() => router.push('/search-users')}
                    >
                        <Text style={styles.findFriendsText}>Find Friends</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={friends}
                    renderItem={renderFriendItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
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
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        flexGrow: 1,
    },
    friendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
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
    friendInfo: {
        flex: 1,
        marginLeft: 12,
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
    bio: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
    },
    icon: {
        fontSize: 80,
        marginBottom: Spacing.lg,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 8,
    },
    emptyDescription: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#ff4444',
        marginBottom: 16,
    },
    retryButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    findFriendsButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 8,
    },
    findFriendsText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
