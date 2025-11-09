/**
 * Category Detail Screen
 * Display videos for a specific category
 */

import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { VideoCard } from '@/src/components/video';
import { useVideosByCategory } from '@/src/hooks/useVideosByCategory';
import { Spacing, BorderRadius } from '@/src/constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

export default function CategoryDetailScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const category = params.slug as string;
    const categoryName = params.name as string;

    const { videos, loading, error, hasMore, loadMore, refresh, refreshing } =
        useVideosByCategory(category, 1, 20);

    const handleVideoPress = useCallback(
        (videoId: string, index: number) => {
            router.push({
                pathname: '/(tabs)/video-feed',
                params: {
                    videoId,
                    index: index.toString(),
                },
            });
        },
        [router],
    );

    const renderVideo = ({ item, index }: { item: any; index: number }) => (
        <View style={styles.videoCard}>
            <VideoCard
                video={item}
                showUser={true}
                onPress={() => handleVideoPress(item.id, index)}
            />
        </View>
    );

    const renderFooter = () => {
        if (!hasMore) return null;
        return (
            <View style={styles.footer}>
                <ActivityIndicator size="small" color="#fe2c55" />
            </View>
        );
    };

    const renderEmpty = () => {
        if (loading) return null;
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="videocam-off-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>
                    No videos in this category yet
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <Stack.Screen
                options={{
                    title: categoryName || 'Category',
                    headerStyle: { backgroundColor: '#fff' },
                    headerTintColor: '#000',
                    headerTitleStyle: { fontWeight: '600' },
                }}
            />
            <StatusBar style="dark" />

            {loading && videos.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                    <Text style={styles.loadingText}>Loading videos...</Text>
                </View>
            ) : error && videos.length === 0 ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>⚠️ {error}</Text>
                    <TouchableOpacity
                        onPress={refresh}
                        style={styles.retryButton}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={videos}
                    renderItem={renderVideo}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.grid}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={renderEmpty}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={refresh}
                            tintColor="#fe2c55"
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    grid: {
        padding: Spacing.md,
    },
    videoCard: {
        width: CARD_WIDTH,
        margin: Spacing.xs,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: Spacing.md,
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    errorText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    retryButton: {
        backgroundColor: '#fe2c55',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    footer: {
        paddingVertical: Spacing.lg,
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        marginTop: Spacing.lg,
        fontSize: 16,
        color: '#999',
        textAlign: 'center',
    },
});
