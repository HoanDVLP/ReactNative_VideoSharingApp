/**
 * Sound/Music Screen
 * Màn hình hiển thị tất cả videos sử dụng cùng một bài hát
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
import type { Video, Music } from '@/src/types/video.types';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SPACING = 2;
const ITEM_WIDTH = (width - ITEM_SPACING * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

export default function SoundScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const soundId = (params.soundId as string) || '';

    const [videos, setVideos] = useState<Video[]>([]);
    const [music, setMusic] = useState<Music | null>(null);
    const [loading, setLoading] = useState(true);
    const [totalVideos, setTotalVideos] = useState(0);
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        loadSoundVideos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [soundId]);

    const loadSoundVideos = async () => {
        try {
            setLoading(true);
            // TODO: Gọi API lấy videos theo sound
            const response = await videoService.getVideos(1, 20);

            if (response.success && response.data) {
                // Filter videos có music này
                const filtered = response.data.videos.filter(
                    (v) => v.music?.id === soundId,
                );

                setVideos(filtered);
                setTotalVideos(filtered.length);

                // Set music info từ video đầu tiên
                if (filtered.length > 0 && filtered[0].music) {
                    setMusic(filtered[0].music);
                }
            }
        } catch (error) {
            console.error('Load sound videos error:', error);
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

    const handleFavorite = () => {
        setIsFavorite(!isFavorite);
        // TODO: Call API to save/unsave sound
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
            {/* Album Cover */}
            <View style={styles.albumContainer}>
                <Image
                    source={{
                        uri:
                            music?.thumbnailUrl ||
                            'https://via.placeholder.com/150',
                    }}
                    style={styles.albumCover}
                    resizeMode="cover"
                />
                <View style={styles.musicIconOverlay}>
                    <Ionicons
                        name="musical-notes"
                        size={24}
                        color={AppColors.light.background}
                    />
                </View>
            </View>

            {/* Music Info */}
            <Text style={styles.musicTitle}>
                {music?.title || 'Original Sound'}
            </Text>
            <Text style={styles.artistName}>
                {music?.artist || 'Unknown Artist'}
            </Text>

            {/* Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {formatNumber(totalVideos)}
                    </Text>
                    <Text style={styles.statLabel}>Videos</Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.favoriteButton]}
                    onPress={handleFavorite}
                >
                    <Ionicons
                        name={isFavorite ? 'bookmark' : 'bookmark-outline'}
                        size={20}
                        color={AppColors.light.background}
                    />
                    <Text style={styles.favoriteButtonText}>
                        {isFavorite ? 'Added to Favorites' : 'Add to Favorites'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionButton}>
                    <Ionicons
                        name="share-outline"
                        size={20}
                        color={AppColors.neutral.gray700}
                    />
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Videos using this sound</Text>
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
                    <Text style={styles.headerTitle}>Sound</Text>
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
                <Text style={styles.headerTitle}>Sound</Text>
                <View style={{ width: 40 }} />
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
                        <Text style={styles.emptyIcon}>🎵</Text>
                        <Text style={styles.emptyTitle}>No videos found</Text>
                        <Text style={styles.emptyText}>
                            No videos are using this sound yet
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
    albumContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: Spacing.base,
        position: 'relative',
    },
    albumCover: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
        backgroundColor: AppColors.neutral.gray200,
    },
    musicIconOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: AppColors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: AppColors.light.background,
    },
    musicTitle: {
        fontSize: Typography.fontSize.xl,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
        marginBottom: 4,
        textAlign: 'center',
    },
    artistName: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray600,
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
    actionsContainer: {
        flexDirection: 'row',
        width: '100%',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    actionButton: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        borderRadius: 24,
        backgroundColor: AppColors.neutral.gray100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    favoriteButton: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: AppColors.primary.main,
        gap: Spacing.xs,
    },
    favoriteButtonText: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.light.background,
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
