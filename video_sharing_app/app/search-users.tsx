/**
 * Search Users Screen
 * Tìm kiếm và follow users
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { userService } from '@/src/services/userService';

interface SearchUser {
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

export default function SearchUsersScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [loading, setLoading] = useState(false);
    const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

    // Refresh search results when screen comes into focus (after returning from user-profile)
    useFocusEffect(
        React.useCallback(() => {
            // Only refresh if there's an active search query
            if (searchQuery.trim().length >= 2) {
                handleSearch(searchQuery);
            }
        }, [searchQuery]),
    );

    const handleSearch = async (query: string) => {
        setSearchQuery(query);

        if (query.trim().length < 2) {
            setUsers([]);
            return;
        }

        try {
            setLoading(true);
            const response = await userService.searchUsers(query.trim());

            if (response.success && response.data) {
                setUsers(response.data.users);
                // Update following status
                const following = new Set<string>();
                response.data.users.forEach((user) => {
                    if (user.isFollowing) {
                        following.add(user.id);
                    }
                });
                setFollowingIds(following);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollowToggle = async (userId: string) => {
        try {
            const isFollowing = followingIds.has(userId);

            // Optimistic update
            const newFollowingIds = new Set(followingIds);
            if (isFollowing) {
                newFollowingIds.delete(userId);
                await userService.unfollowUser(userId);
            } else {
                newFollowingIds.add(userId);
                await userService.followUser(userId);
            }
            setFollowingIds(newFollowingIds);

            // Update user in list
            setUsers(
                users.map((user) =>
                    user.id === userId
                        ? {
                              ...user,
                              isFollowing: !isFollowing,
                              followersCount: isFollowing
                                  ? user.followersCount - 1
                                  : user.followersCount + 1,
                          }
                        : user,
                ),
            );
        } catch (error) {
            console.error('Follow error:', error);
            // Revert on error
            handleSearch(searchQuery);
        }
    };

    const renderUserItem = ({ item }: { item: SearchUser }) => (
        <TouchableOpacity
            style={styles.userItem}
            onPress={() => {
                // Navigate to user profile
                router.push(`/user-profile?userId=${item.id}`);
            }}
        >
            <View style={styles.userInfo}>
                {item.avatar ? (
                    <Image
                        source={{ uri: item.avatar }}
                        style={styles.avatar}
                    />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Ionicons name="person" size={24} color="#999" />
                    </View>
                )}

                <View style={styles.userDetails}>
                    <View style={styles.nameRow}>
                        <Text style={styles.username}>{item.username}</Text>
                        {item.verified && (
                            <Ionicons
                                name="checkmark-circle"
                                size={16}
                                color="#0095f6"
                            />
                        )}
                    </View>
                    <Text style={styles.fullName}>{item.fullName}</Text>
                    {item.bio && (
                        <Text style={styles.bio} numberOfLines={1}>
                            {item.bio}
                        </Text>
                    )}
                    <Text style={styles.stats}>
                        {item.followersCount} followers
                    </Text>
                </View>
            </View>

            <TouchableOpacity
                style={[
                    styles.followButton,
                    followingIds.has(item.id) && styles.followingButton,
                ]}
                onPress={() => handleFollowToggle(item.id)}
            >
                <Text
                    style={[
                        styles.followButtonText,
                        followingIds.has(item.id) && styles.followingButtonText,
                    ]}
                >
                    {followingIds.has(item.id) ? 'Following' : 'Follow'}
                </Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Search Users</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
                <Ionicons
                    name="search"
                    size={20}
                    color="#999"
                    style={styles.searchIcon}
                />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by username or name..."
                    placeholderTextColor="#999"
                    value={searchQuery}
                    onChangeText={handleSearch}
                    autoCapitalize="none"
                    autoCorrect={false}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity
                        onPress={() => {
                            setSearchQuery('');
                            setUsers([]);
                        }}
                    >
                        <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Results */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                </View>
            ) : users.length > 0 ? (
                <FlatList
                    data={users}
                    renderItem={renderUserItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContainer}
                />
            ) : searchQuery.length >= 2 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="search-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>No users found</Text>
                    <Text style={styles.emptySubText}>
                        Try different keywords
                    </Text>
                </View>
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="people-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyText}>Search for users</Text>
                    <Text style={styles.emptySubText}>
                        Find friends to follow
                    </Text>
                </View>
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
        borderBottomColor: '#f0f0f0',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        margin: 16,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
        paddingVertical: 4,
    },
    listContainer: {
        paddingBottom: 16,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 12,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    avatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userDetails: {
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
        fontSize: 13,
        color: '#999',
        marginTop: 2,
    },
    stats: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    followButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 6,
    },
    followingButton: {
        backgroundColor: '#fff',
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#999',
        marginTop: 16,
    },
    emptySubText: {
        fontSize: 14,
        color: '#ccc',
        marginTop: 8,
    },
});
