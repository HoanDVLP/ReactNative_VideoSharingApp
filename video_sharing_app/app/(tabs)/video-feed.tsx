/**
 * Video Feed Screen
 * Feed video fullscreen với swipe vertical (giống TikTok)
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    Dimensions,
    ViewToken,
    ActivityIndicator,
    Text,
    Modal,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { VideoPlayer } from '@/src/components/video/VideoPlayer';
import { CommentsBottomSheet } from '@/src/components/video/CommentsBottomSheet';
import { ShareBottomSheet } from '@/src/components/video/ShareBottomSheet';
import { useVideos } from '@/src/hooks/useVideos';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function VideoFeedScreen() {
    const params = useLocalSearchParams();
    const videoId = params.videoId as string | undefined;
    const initialIndex = params.index ? parseInt(params.index as string) : 0;

    console.log('🎬 VideoFeedScreen mounted');
    console.log('📦 Params:', { videoId, initialIndex });

    const { videos, loading, error, hasMore, loadMore, refresh, refreshing } =
        useVideos(1, 20);
    const [activeVideoIndex, setActiveVideoIndex] = useState(0);
    const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
    const [showComments, setShowComments] = useState(false);
    const [showShare, setShowShare] = useState(false);
    const [videosWithUpdatedCounts, setVideosWithUpdatedCounts] =
        useState(videos);
    const flatListRef = useRef<FlatList>(null);
    const hasScrolledToInitial = useRef(false);

    // Update local videos when videos change
    useEffect(() => {
        console.log('📹 Videos changed, count:', videos.length);
        setVideosWithUpdatedCounts(videos);
    }, [videos]);

    // Scroll to initial video and set as active when videos are loaded
    useEffect(() => {
        if (videos.length > 0 && !hasScrolledToInitial.current) {
            hasScrolledToInitial.current = true;

            // Nếu có videoId, tìm index của video đó trong danh sách
            let targetIndex = 0;
            if (videoId) {
                const foundIndex = videos.findIndex((v) => v.id === videoId);
                console.log('🔍 Looking for video ID:', videoId);
                console.log('🎯 Found at index:', foundIndex);
                console.log(
                    '📋 All video IDs:',
                    videos.map((v) => v.id),
                );

                if (foundIndex !== -1) {
                    targetIndex = foundIndex;
                    console.log(
                        '✅ Video found, will scroll to index:',
                        targetIndex,
                    );
                } else {
                    console.warn(
                        '⚠️ Video not found in list, using index:',
                        initialIndex,
                    );
                    targetIndex = initialIndex;
                }
            } else if (initialIndex >= 0 && initialIndex < videos.length) {
                targetIndex = initialIndex;
                console.log('📍 Using initial index:', targetIndex);
            }

            console.log('� Total videos:', videos.length);
            console.log('▶️ Final target index:', targetIndex);

            // Set active video index TRƯỚC
            setActiveVideoIndex(targetIndex);

            // Scroll đến video nếu không phải video đầu tiên
            if (targetIndex > 0 && flatListRef.current) {
                // Delay lớn hơn để đảm bảo FlatList đã render xong
                setTimeout(() => {
                    console.log('🚀 Attempting scroll to index:', targetIndex);
                    try {
                        flatListRef.current?.scrollToIndex({
                            index: targetIndex,
                            animated: false,
                        });
                        console.log('✅ Scroll command executed');
                    } catch (error) {
                        console.error('❌ Scroll error:', error);
                    }
                }, 500);
            } else {
                console.log(
                    'ℹ️ No scroll needed, target is first video or flatListRef not ready',
                );
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videos.length]);

    // Pause all videos when screen loses focus
    useFocusEffect(
        useCallback(() => {
            console.log('🎬 Video feed screen focused');
            return () => {
                console.log(
                    '👋 Video feed screen unfocused - pausing all videos',
                );
                // When screen loses focus, set active index to -1 to pause all videos
                setActiveVideoIndex(-1);
            };
        }, []),
    );

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0) {
                const newIndex = viewableItems[0].index || 0;
                console.log(
                    '👁️ Viewable changed, setting active to index:',
                    newIndex,
                );
                setActiveVideoIndex(newIndex);
            }
        },
    ).current;

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 80,
    }).current;

    const handleComment = useCallback((videoId: string) => {
        setSelectedVideoId(videoId);
        setShowComments(true);
    }, []);

    const handleCloseComments = useCallback(() => {
        setShowComments(false);
        setSelectedVideoId(null);
    }, []);

    const handleShare = useCallback((videoId: string) => {
        setSelectedVideoId(videoId);
        setShowShare(true);
    }, []);

    const handleCloseShare = useCallback(() => {
        setShowShare(false);
        setSelectedVideoId(null);
    }, []);

    const handleShareTo = useCallback(
        (platform: string) => {
            console.log('Share to:', platform, 'video:', selectedVideoId);
            // TODO: Implement actual sharing logic
        },
        [selectedVideoId],
    );

    return (
        <View style={styles.container}>
            <StatusBar style="light" hidden />

            {loading && videos.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fe2c55" />
                    <Text style={styles.loadingText}>Loading videos...</Text>
                </View>
            ) : error && videos.length === 0 ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : videos.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No videos yet</Text>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={videosWithUpdatedCounts}
                    renderItem={({ item, index }) => (
                        <VideoPlayer
                            video={item}
                            isActive={index === activeVideoIndex}
                            onComment={() => handleComment(item.id)}
                            onShare={() => handleShare(item.id)}
                        />
                    )}
                    keyExtractor={(item) => item.id}
                    pagingEnabled
                    showsVerticalScrollIndicator={false}
                    snapToInterval={SCREEN_HEIGHT}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    onViewableItemsChanged={onViewableItemsChanged}
                    viewabilityConfig={viewabilityConfig}
                    removeClippedSubviews
                    maxToRenderPerBatch={2}
                    windowSize={3}
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    refreshing={refreshing}
                    onRefresh={refresh}
                    onScrollToIndexFailed={(info) => {
                        console.warn('⚠️ Scroll to index failed:', info);
                        const wait = new Promise((resolve) =>
                            setTimeout(resolve, 500),
                        );
                        wait.then(() => {
                            console.log(
                                '🔄 Retrying scroll to index:',
                                info.index,
                            );
                            flatListRef.current?.scrollToIndex({
                                index: info.index,
                                animated: false,
                            });
                        });
                    }}
                />
            )}

            <Modal
                visible={showComments && selectedVideoId !== null}
                animationType="slide"
                transparent
                onRequestClose={handleCloseComments}
            >
                {selectedVideoId && (
                    <CommentsBottomSheet
                        videoId={selectedVideoId}
                        initialCount={
                            videosWithUpdatedCounts.find(
                                (v) => v.id === selectedVideoId,
                            )?.commentsCount || 0
                        }
                        onClose={handleCloseComments}
                        onCommentAdded={() => {
                            // Update comments count locally
                            setVideosWithUpdatedCounts((prevVideos) =>
                                prevVideos.map((video) =>
                                    video.id === selectedVideoId
                                        ? {
                                              ...video,
                                              commentsCount:
                                                  video.commentsCount + 1,
                                          }
                                        : video,
                                ),
                            );
                        }}
                    />
                )}
            </Modal>

            {showShare && selectedVideoId && (
                <ShareBottomSheet
                    visible={showShare}
                    onClose={handleCloseShare}
                    onShare={handleShareTo}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    loadingText: {
        color: '#fff',
        marginTop: 10,
        fontSize: 16,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        padding: 20,
    },
    errorText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
    emptyText: {
        color: '#fff',
        fontSize: 16,
    },
});
