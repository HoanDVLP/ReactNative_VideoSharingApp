/**
 * Hashtag Screen
 * Màn hình hiển thị tất cả videos có cùng hashtag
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
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';
import { videoService } from '@/src/services/videoService';
import type { Video } from '@/src/types/video.types';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SPACING = 2;
const ITEM_WIDTH = (width - ITEM_SPACING * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

export default function HashtagScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const hashtag = (params.hashtag as string) || '';

    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalViews, setTotalViews] = useState(0);
    const [totalVideos, setTotalVideos] = useState(0);

    useEffect(() => {
        loadHashtagVideos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hashtag]);

    const loadHashtagVideos = async () => {
        try {
            setLoading(true);
            // TODO: Gọi API lấy videos theo hashtag
            // Tạm thời dùng mock data
            const response = await videoService.getVideos(1, 20);

            if (response.success && response.data) {
                // Filter videos có hashtag này
                const filtered = response.data.videos.filter((v) =>
                    v.hashtags?.some(
                        (tag) => tag.toLowerCase() === hashtag.toLowerCase(),
                    ),
                );

                setVideos(filtered);
                setTotalVideos(filtered.length);

                // Tính tổng views
                const views = filtered.reduce(
                    (sum, v) => sum + v.viewsCount,
                    0,
                );
                setTotalViews(views);
            }
        } catch (error) {
            console.error('Load hashtag videos error:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000000) {
            return (num / 1000000000).toFixed(1) + 'B';
        }
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    const renderVideoItem = ({ item }: { item: Video }) => (
        <TouchableOpacity
            style={styles.videoItem}
            onPress={() => {
                router.push({
                    pathname: '/(tabs)/video-feed',
                    params: { videoId: item.id },
                });
            }}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.thumbnailUrl }}
                style={styles.thumbnail}
                resizeMode="cover"
            />
            <View style={styles.videoOverlay}>
                <View style={styles.viewsContainer}>
                    <Ionicons
                        name="play"
                        size={12}
                        color={AppColors.light.background}
                    />
                    <Text style={styles.viewsText}>
                        {formatNumber(item.viewsCount)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.hashtagIconContainer}>
                <Text style={styles.hashtagIcon}>#</Text>
            </View>
            <Text style={styles.hashtagTitle}>{hashtag}</Text>
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {formatNumber(totalVideos)}
                    </Text>
                    <Text style={styles.statLabel}>Videos</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {formatNumber(totalViews)}
                    </Text>
                    <Text style={styles.statLabel}>Views</Text>
                </View>
            </View>
            <Text style={styles.sectionTitle}>All Videos</Text>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <StatusBar style="dark" />
                <View style={styles.headerBar}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color={AppColors.neutral.gray900}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>#{hashtag}</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={AppColors.primary.main}
                    />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header Bar */}
            <View style={styles.headerBar}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                >
                    <Ionicons
                        name="arrow-back"
                        size={24}
                        color={AppColors.neutral.gray900}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>#{hashtag}</Text>
                <TouchableOpacity style={styles.shareButton}>
                    <Ionicons
                        name="share-outline"
                        size={24}
                        color={AppColors.neutral.gray900}
                    />
                </TouchableOpacity>
            </View>

            {/* Videos Grid */}
            <FlatList
                data={videos}
                renderItem={renderVideoItem}
                keyExtractor={(item) => item.id}
                numColumns={COLUMN_COUNT}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🔍</Text>
                        <Text style={styles.emptyTitle}>No videos found</Text>
                        <Text style={styles.emptyText}>
                            There are no videos with #{hashtag} yet
                        </Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.light.background,
    },
    headerBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
    },
    shareButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingTop: Spacing.base,
    },
    header: {
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.lg,
        marginBottom: Spacing.base,
    },
    hashtagIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: AppColors.primary.light,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.base,
    },
    hashtagIcon: {
        fontSize: 40,
        color: AppColors.primary.main,
        fontWeight: Typography.fontWeight.bold,
    },
    hashtagTitle: {
        fontSize: Typography.fontSize['2xl'],
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
        marginBottom: Spacing.base,
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
    },
    statValue: {
        fontSize: Typography.fontSize.xl,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray600,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: AppColors.neutral.gray300,
    },
    sectionTitle: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
        alignSelf: 'flex-start',
        marginTop: Spacing.base,
    },
    videoItem: {
        width: ITEM_WIDTH,
        height: ITEM_WIDTH * 1.5,
        margin: ITEM_SPACING,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: AppColors.neutral.gray100,
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    videoOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.xs,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    viewsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewsText: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.light.background,
        fontWeight: Typography.fontWeight.semiBold,
        marginLeft: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: Spacing['2xl'],
        paddingHorizontal: Spacing.xl,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: Spacing.base,
    },
    emptyTitle: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
        marginBottom: Spacing.xs,
    },
    emptyText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray600,
        textAlign: 'center',
    },
});
