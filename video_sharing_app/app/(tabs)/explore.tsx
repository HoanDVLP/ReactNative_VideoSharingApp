/**
 * Explore/Search Screen
 * Màn hình tìm kiếm videos từ backend
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    TextInput,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { VideoCard } from '@/src/components/video';
import { Spacing } from '@/src/constants/theme';
import { useSearchVideos } from '@/src/hooks/useSearchVideos';

type TabType = 'Trending' | 'Accounts' | 'Streaming' | 'Audio';

export default function ExploreScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('Trending');
    const { videos, loading, error, search, loadMore, hasMore } =
        useSearchVideos();

    // Trigger search when query changes (with debounce)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim()) {
                console.log('🔍 Searching for:', searchQuery);
                search(searchQuery);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchQuery, search]);

    // Log videos when they change
    useEffect(() => {
        if (videos.length > 0) {
            console.log('📹 Videos loaded:', videos.length);
            console.log('📹 First video:', videos[0]);
        }
    }, [videos]);

    const handleVideoPress = (videoId: string) => {
        router.push('/(tabs)/video-feed');
    };

    const tabs: TabType[] = ['Trending', 'Accounts', 'Streaming', 'Audio'];

    const formatViews = (views: number): string => {
        if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
        if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
        return views.toString();
    };

    const formatLikes = (likes: number): string => {
        if (likes >= 1000000) return `${(likes / 1000000).toFixed(1)}M`;
        if (likes >= 1000) return `${(likes / 1000).toFixed(1)}K`;
        return likes.toString();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header với Search Input */}
            <View style={styles.header}>
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search"
                        placeholderTextColor="#999"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery ? (
                        <TouchableOpacity
                            onPress={() => setSearchQuery('')}
                            style={styles.clearButton}
                        >
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color="#999"
                            />
                        </TouchableOpacity>
                    ) : null}
                </View>
            </View>

            {/* Tabs */}
            {searchQuery.trim() ? (
                <View style={styles.tabsContainer}>
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tab,
                                activeTab === tab && styles.activeTab,
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === tab && styles.activeTabText,
                                ]}
                            >
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            ) : null}

            {/* Content */}
            {loading && videos.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                    <Text style={styles.loadingText}>Searching...</Text>
                </View>
            ) : error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : videos.length === 0 && searchQuery.trim() ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No videos found</Text>
                    <Text style={styles.emptySubtext}>
                        Try different keywords
                    </Text>
                </View>
            ) : videos.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>🔍</Text>
                    <Text style={styles.emptySubtext}>
                        Search for videos, creators, and more
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={videos}
                    numColumns={2}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            style={[
                                styles.videoCard,
                                index % 2 === 0 && styles.videoCardLeft,
                            ]}
                            onPress={() => handleVideoPress(item.id)}
                        >
                            <View style={styles.cardContainer}>
                                {item.thumbnailUrl ? (
                                    <Image
                                        source={{ uri: item.thumbnailUrl }}
                                        style={styles.thumbnail}
                                        resizeMode="cover"
                                        onError={(e) =>
                                            console.log(
                                                'Image error:',
                                                e.nativeEvent.error,
                                                'URL:',
                                                item.thumbnailUrl,
                                            )
                                        }
                                        onLoad={() =>
                                            console.log(
                                                'Image loaded:',
                                                item.thumbnailUrl,
                                            )
                                        }
                                    />
                                ) : (
                                    <View
                                        style={[
                                            styles.thumbnail,
                                            styles.placeholderContainer,
                                        ]}
                                    >
                                        <Text style={styles.placeholderText}>
                                            No Image
                                        </Text>
                                    </View>
                                )}
                                {item.isLive && (
                                    <View style={styles.liveBadge}>
                                        <Text style={styles.liveText}>
                                            ● LIVE
                                        </Text>
                                    </View>
                                )}
                                <View style={styles.videoStats}>
                                    <Text style={styles.viewsText}>
                                        👁 {formatViews(item.viewsCount)} views
                                    </Text>
                                    <Text style={styles.likesText}>
                                        ♥ {formatLikes(item.likesCount)}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.videoTitle} numberOfLines={2}>
                                {item.title}
                            </Text>
                            <View style={styles.userInfo}>
                                {item.user?.avatar ? (
                                    <Image
                                        source={{ uri: item.user.avatar }}
                                        style={styles.userAvatar}
                                    />
                                ) : (
                                    <View
                                        style={[
                                            styles.userAvatar,
                                            styles.avatarPlaceholder,
                                        ]}
                                    >
                                        <Text style={styles.avatarText}>
                                            {item.user?.username?.[0]?.toUpperCase() ||
                                                'U'}
                                        </Text>
                                    </View>
                                )}
                                <Text style={styles.username} numberOfLines={1}>
                                    {item.user?.username || 'Unknown'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={styles.columnWrapper}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        hasMore && loading ? (
                            <ActivityIndicator
                                size="small"
                                color="#fe2c55"
                                style={styles.footerLoader}
                            />
                        ) : null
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
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.sm,
        paddingBottom: Spacing.xs,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 40,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    clearButton: {
        padding: 4,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginRight: 8,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
    },
    activeTab: {
        backgroundColor: '#fe2c55',
    },
    tabText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#fff',
    },
    listContent: {
        paddingHorizontal: Spacing.xs,
        paddingTop: Spacing.sm,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xs,
    },
    videoCard: {
        width: '48%',
        marginBottom: Spacing.md,
    },
    videoCardLeft: {
        marginRight: '4%',
    },
    cardContainer: {
        position: 'relative',
        width: '100%',
        aspectRatio: 9 / 16,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    liveBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#fe2c55',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    liveText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold',
    },
    videoStats: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewsText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
        marginRight: 6,
    },
    likesText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
    },
    videoTitle: {
        fontSize: 13,
        fontWeight: '500',
        color: '#000',
        marginTop: 6,
        lineHeight: 18,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    userAvatar: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginRight: 6,
    },
    username: {
        fontSize: 12,
        color: '#666',
        flex: 1,
    },
    placeholderContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
    },
    placeholderText: {
        fontSize: 12,
        color: '#999',
    },
    avatarPlaceholder: {
        backgroundColor: '#fe2c55',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 8,
        color: '#fff',
        fontWeight: 'bold',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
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
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        fontSize: 48,
        marginBottom: 10,
    },
    emptySubtext: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    footerLoader: {
        marginVertical: 20,
    },
});
