/**
 * Trending Screen
 * Màn hình hiển thị hashtags và sounds đang trending
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppColors, Typography, Spacing } from '@/src/constants/theme';

interface TrendingHashtag {
    tag: string;
    videosCount: number;
    viewsCount: number;
    trend: 'up' | 'down' | 'stable';
}

interface TrendingSound {
    id: string;
    title: string;
    artist: string;
    thumbnailUrl: string;
    videosCount: number;
    trend: 'up' | 'down' | 'stable';
}

export default function TrendingScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'hashtags' | 'sounds'>(
        'hashtags',
    );
    const [loading, setLoading] = useState(true);
    const [hashtags, setHashtags] = useState<TrendingHashtag[]>([]);
    const [sounds, setSounds] = useState<TrendingSound[]>([]);

    useEffect(() => {
        loadTrendingData();
    }, []);

    const loadTrendingData = async () => {
        try {
            setLoading(true);
            // TODO: Call API to get trending data
            // Mock data for now
            setHashtags([
                {
                    tag: 'trending',
                    videosCount: 12500,
                    viewsCount: 45000000,
                    trend: 'up',
                },
                {
                    tag: 'viral',
                    videosCount: 8900,
                    viewsCount: 32000000,
                    trend: 'up',
                },
                {
                    tag: 'fyp',
                    videosCount: 15000,
                    viewsCount: 67000000,
                    trend: 'stable',
                },
                {
                    tag: 'dance',
                    videosCount: 7200,
                    viewsCount: 28000000,
                    trend: 'up',
                },
                {
                    tag: 'comedy',
                    videosCount: 6500,
                    viewsCount: 25000000,
                    trend: 'down',
                },
                {
                    tag: 'food',
                    videosCount: 5800,
                    viewsCount: 22000000,
                    trend: 'up',
                },
                {
                    tag: 'travel',
                    videosCount: 4900,
                    viewsCount: 18000000,
                    trend: 'stable',
                },
                {
                    tag: 'music',
                    videosCount: 9200,
                    viewsCount: 35000000,
                    trend: 'up',
                },
            ]);

            setSounds([
                {
                    id: '1',
                    title: 'Summer Vibes',
                    artist: 'DJ Cool',
                    thumbnailUrl: 'https://via.placeholder.com/100',
                    videosCount: 3400,
                    trend: 'up',
                },
                {
                    id: '2',
                    title: 'Dance with Me',
                    artist: 'Pop Star',
                    thumbnailUrl: 'https://via.placeholder.com/100',
                    videosCount: 2800,
                    trend: 'up',
                },
                {
                    id: '3',
                    title: 'Chill Beats',
                    artist: 'Lo-Fi Master',
                    thumbnailUrl: 'https://via.placeholder.com/100',
                    videosCount: 2100,
                    trend: 'stable',
                },
                {
                    id: '4',
                    title: 'Party Time',
                    artist: 'EDM King',
                    thumbnailUrl: 'https://via.placeholder.com/100',
                    videosCount: 1900,
                    trend: 'up',
                },
            ]);
        } catch (error) {
            console.error('Load trending error:', error);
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

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case 'up':
                return (
                    <Ionicons name="trending-up" size={16} color="#10B981" />
                );
            case 'down':
                return (
                    <Ionicons name="trending-down" size={16} color="#EF4444" />
                );
            default:
                return (
                    <Ionicons
                        name="remove"
                        size={16}
                        color={AppColors.neutral.gray400}
                    />
                );
        }
    };

    const renderHashtagItem = ({
        item,
        index,
    }: {
        item: TrendingHashtag;
        index: number;
    }) => (
        <TouchableOpacity
            style={styles.listItem}
            onPress={() =>
                router.push({
                    pathname: '/hashtag/[tag]',
                    params: { hashtag: item.tag },
                })
            }
            activeOpacity={0.7}
        >
            <View style={styles.rankContainer}>
                <Text style={styles.rankNumber}>{index + 1}</Text>
            </View>
            <View style={styles.hashtagIconContainer}>
                <Text style={styles.hashtagIcon}>#</Text>
            </View>
            <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>#{item.tag}</Text>
                <View style={styles.statsRow}>
                    <Text style={styles.statText}>
                        {formatNumber(item.videosCount)} videos
                    </Text>
                    <Text style={styles.statDot}>•</Text>
                    <Text style={styles.statText}>
                        {formatNumber(item.viewsCount)} views
                    </Text>
                </View>
            </View>
            <View style={styles.trendContainer}>
                {getTrendIcon(item.trend)}
            </View>
        </TouchableOpacity>
    );

    const renderSoundItem = ({
        item,
        index,
    }: {
        item: TrendingSound;
        index: number;
    }) => (
        <TouchableOpacity
            style={styles.listItem}
            onPress={() =>
                router.push({
                    pathname: '/sound/[soundId]',
                    params: { soundId: item.id },
                })
            }
            activeOpacity={0.7}
        >
            <View style={styles.rankContainer}>
                <Text style={styles.rankNumber}>{index + 1}</Text>
            </View>
            <Image
                source={{ uri: item.thumbnailUrl }}
                style={styles.soundThumbnail}
            />
            <View style={styles.itemContent}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                </Text>
                <View style={styles.statsRow}>
                    <Text style={styles.artistText} numberOfLines={1}>
                        {item.artist}
                    </Text>
                    <Text style={styles.statDot}>•</Text>
                    <Text style={styles.statText}>
                        {formatNumber(item.videosCount)} videos
                    </Text>
                </View>
            </View>
            <View style={styles.trendContainer}>
                {getTrendIcon(item.trend)}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />

            {/* Header */}
            <View style={styles.header}>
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
                <Text style={styles.headerTitle}>Trending</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'hashtags' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('hashtags')}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'hashtags' && styles.activeTabText,
                        ]}
                    >
                        Hashtags
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'sounds' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('sounds')}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'sounds' && styles.activeTabText,
                        ]}
                    >
                        Sounds
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={AppColors.primary.main}
                    />
                </View>
            ) : (
                <>
                    {activeTab === 'hashtags' ? (
                        <FlatList
                            data={hashtags}
                            renderItem={renderHashtagItem}
                            keyExtractor={(item, index) => index.toString()}
                            contentContainerStyle={styles.listContent}
                            showsVerticalScrollIndicator={false}
                        />
                    ) : (
                        <FlatList
                            data={sounds}
                            renderItem={renderSoundItem}
                            keyExtractor={(item, index) => index.toString()}
                            contentContainerStyle={styles.listContent}
                            showsVerticalScrollIndicator={false}
                        />
                    )}
                </>
            )}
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
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    tab: {
        flex: 1,
        paddingVertical: Spacing.base,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: AppColors.primary.main,
    },
    tabText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray600,
        fontWeight: Typography.fontWeight.medium,
    },
    activeTabText: {
        color: AppColors.primary.main,
        fontWeight: Typography.fontWeight.semiBold,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingVertical: Spacing.xs,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.neutral.gray100,
    },
    rankContainer: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
    },
    rankNumber: {
        fontSize: Typography.fontSize.lg,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray600,
    },
    hashtagIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: AppColors.primary.light,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.base,
    },
    hashtagIcon: {
        fontSize: 24,
        color: AppColors.primary.main,
        fontWeight: Typography.fontWeight.bold,
    },
    soundThumbnail: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: AppColors.neutral.gray200,
        marginRight: Spacing.base,
    },
    itemContent: {
        flex: 1,
        marginRight: Spacing.sm,
    },
    itemTitle: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
        marginBottom: 4,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray600,
    },
    artistText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray600,
        maxWidth: 100,
    },
    statDot: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray400,
        marginHorizontal: 6,
    },
    trendContainer: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
