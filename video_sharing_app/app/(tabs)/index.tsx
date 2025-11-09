/**
 * Home Feed Screen
 * Màn hình chính với Stories, Trending, Browse Topics, Streaming
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';
import { VideoCard, StoryCircle } from '@/src/components/video';
import { Badge } from '@/src/components/common';
import {
    mockStories,
    mockStreamingVideos,
    mockCategories,
} from '@/src/utils/mockData';
import { useVideos } from '@/src/hooks/useVideos';

export default function HomeScreen() {
    const router = useRouter();
    const { videos, loading, error, refreshing, refresh } = useVideos(1, 10);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.logo}>📹 Video Sharing App</Text>
                </View>
                <TouchableOpacity style={styles.notificationBtn}>
                    <Text style={styles.notificationIcon}>🔔</Text>
                    <Badge dot variant="error" style={styles.notificationDot} />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        tintColor="#fe2c55"
                    />
                }
            >
                {/* Stories Section */}
                <View style={styles.section}>
                    <FlatList
                        data={mockStories}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => <StoryCircle story={item} />}
                        contentContainerStyle={styles.storiesContainer}
                    />
                </View>

                {/* Top Trending Section - Load from Backend */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Top trending</Text>
                        <TouchableOpacity
                            onPress={() => {
                                // @ts-ignore
                                router.push('/(tabs)/video-feed');
                            }}
                        >
                            <Text style={styles.viewMore}>View more</Text>
                        </TouchableOpacity>
                    </View>

                    {loading && videos.length === 0 ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#fe2c55" />
                            <Text style={styles.loadingText}>
                                Loading videos...
                            </Text>
                        </View>
                    ) : error ? (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>⚠️ {error}</Text>
                            <TouchableOpacity
                                onPress={refresh}
                                style={styles.retryButton}
                            >
                                <Text style={styles.retryButtonText}>
                                    Retry
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : videos.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                        >
                            <View style={styles.trendingRow}>
                                {videos.slice(0, 10).map((video, index) => (
                                    <View
                                        key={video.id}
                                        style={styles.trendingCard}
                                    >
                                        <VideoCard
                                            video={video}
                                            showUser={false}
                                            onPress={() => {
                                                router.push({
                                                    pathname:
                                                        '/(tabs)/video-feed',
                                                    params: {
                                                        videoId: video.id,
                                                        index: index.toString(),
                                                    },
                                                });
                                            }}
                                        />
                                    </View>
                                ))}
                            </View>
                        </ScrollView>
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>
                                No videos yet. Be the first to upload! 🎥
                            </Text>
                        </View>
                    )}
                </View>

                {/* Browse Topic Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Browse Topics</Text>
                        <TouchableOpacity
                            onPress={() => {
                                // @ts-ignore
                                router.push('/(tabs)/categories');
                            }}
                        >
                            <Text style={styles.viewMore}>View all</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.categoriesGrid}>
                        {mockCategories.slice(0, 8).map((category) => (
                            <TouchableOpacity
                                key={category.id}
                                style={styles.categoryItem}
                                onPress={() => {
                                    // @ts-ignore
                                    router.push({
                                        pathname: '/category/[slug]',
                                        params: {
                                            slug: category.id,
                                            name: category.name,
                                        },
                                    });
                                }}
                            >
                                <View style={styles.categoryIcon}>
                                    <Text style={styles.categoryIconText}>
                                        {category.icon}
                                    </Text>
                                </View>
                                <Text style={styles.categoryName}>
                                    {category.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Streaming Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Streaming</Text>
                        <TouchableOpacity>
                            <Text style={styles.viewMore}>View more</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    >
                        <View style={styles.trendingRow}>
                            {mockStreamingVideos.map((video, index) => (
                                <View
                                    key={video.id}
                                    style={styles.trendingCard}
                                >
                                    <VideoCard
                                        video={video}
                                        showUser={false}
                                        onPress={() => {
                                            router.push('/(tabs)/video-feed');
                                        }}
                                    />
                                </View>
                            ))}
                        </View>
                    </ScrollView>
                </View>

                {/* Audio Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Audio</Text>
                        <TouchableOpacity>
                            <Text style={styles.viewMore}>View more</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    >
                        <View style={styles.audioRow}>
                            {[
                                'Perfect lady',
                                'Experience',
                                'Yourself',
                                'Expert',
                            ].map((title, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.audioCard}
                                >
                                    <View style={styles.audioThumbnail}>
                                        <Text style={styles.audioIcon}>🎵</Text>
                                    </View>
                                    <Text
                                        style={styles.audioTitle}
                                        numberOfLines={1}
                                    >
                                        {title}
                                    </Text>
                                    <Text style={styles.audioSubtitle}>
                                        Podcast
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>

                {/* Bottom spacing */}
                <View style={styles.bottomSpacing} />
            </ScrollView>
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
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.light.border,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
    },
    notificationBtn: {
        position: 'relative',
    },
    notificationIcon: {
        fontSize: 24,
    },
    notificationDot: {
        position: 'absolute',
        top: 2,
        right: 2,
    },
    scrollView: {
        flex: 1,
    },
    section: {
        marginTop: Spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.base,
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.fontSize.xl,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
    },
    viewMore: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.primary.main,
        fontWeight: Typography.fontWeight.medium,
    },
    storiesContainer: {
        paddingHorizontal: Spacing.base,
    },
    trendingRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.base,
        gap: Spacing.base,
    },
    trendingCard: {
        width: 160,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: Spacing.base,
        gap: Spacing.base,
    },
    categoryItem: {
        alignItems: 'center',
        width: '22%',
    },
    categoryIcon: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.md,
        backgroundColor: AppColors.neutral.gray50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    categoryIconText: {
        fontSize: 28,
    },
    categoryName: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray700,
        textAlign: 'center',
    },
    audioRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.base,
        gap: Spacing.base,
    },
    audioCard: {
        width: 120,
    },
    audioThumbnail: {
        width: 120,
        height: 120,
        borderRadius: BorderRadius.md,
        backgroundColor: AppColors.neutral.gray50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    audioIcon: {
        fontSize: 40,
    },
    audioTitle: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray900,
    },
    audioSubtitle: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray500,
    },
    bottomSpacing: {
        height: Spacing['4xl'],
    },
    loadingContainer: {
        paddingVertical: Spacing['3xl'],
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: Spacing.md,
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray500,
    },
    errorContainer: {
        paddingVertical: Spacing['3xl'],
        paddingHorizontal: Spacing.base,
        alignItems: 'center',
    },
    errorText: {
        fontSize: Typography.fontSize.sm,
        color: '#ef4444',
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    retryButton: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        backgroundColor: AppColors.primary.main,
        borderRadius: BorderRadius.md,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.medium,
    },
    emptyContainer: {
        paddingVertical: Spacing['3xl'],
        paddingHorizontal: Spacing.base,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray500,
        textAlign: 'center',
    },
});
