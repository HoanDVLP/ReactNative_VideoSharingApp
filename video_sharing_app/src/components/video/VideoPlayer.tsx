/**
 * VideoPlayer Component
 * Fullscreen video player với controls và interactions
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Pressable,
    Animated,
    Image,
} from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { type Video as VideoType } from '@/src/types';
import { Avatar } from '../common';
import { videoService } from '@/src/services/videoService';

interface VideoPlayerProps {
    video: VideoType;
    isActive: boolean;
    onLike?: () => void;
    onComment?: () => void;
    onShare?: () => void;
    onFollow?: () => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
    video,
    isActive,
    onLike,
    onComment,
    onShare,
    onFollow,
}) => {
    // Check if it's an image (duration = 0) or video
    const isImage = video.duration === 0;

    // Always call hook (React rule), but use placeholder URL for images
    const player = useVideoPlayer(isImage ? '' : video.videoUrl, (player) => {
        if (!isImage) {
            player.loop = true;
            player.muted = false; // Bật tiếng
        }
    });

    const [isPlaying, setIsPlaying] = useState(!isImage);
    const [isMuted, setIsMuted] = useState(false); // Start unmuted
    const [isLiked, setIsLiked] = useState(video.isLiked || false);
    const [isSaved, setIsSaved] = useState(video.isSaved || false);
    const [likesCount, setLikesCount] = useState(video.likesCount);

    // Double tap to like
    const lastTap = useRef<number>(0);
    const likeAnimation = useRef(new Animated.Value(0)).current;
    const hasIncrementedView = useRef(false);

    // Handle play/pause based on isActive (only for videos)
    useEffect(() => {
        if (isImage) return;

        const timer = setTimeout(async () => {
            if (isActive) {
                console.log('▶️ Playing video:', video.title);
                try {
                    await player.play();
                    setIsPlaying(true);
                } catch (error) {
                    console.warn(
                        '⚠️ Autoplay prevented, user interaction needed',
                    );
                    setIsPlaying(false);
                }

                // Increment view count once when video becomes active
                if (!hasIncrementedView.current) {
                    hasIncrementedView.current = true;
                    console.log('👁️ Incrementing view for video:', video.id);
                    videoService
                        .incrementView(video.id)
                        .then(() => {
                            console.log('✅ View incremented successfully');
                        })
                        .catch((error) => {
                            console.error('❌ Increment view error:', error);
                        });
                }
            } else {
                console.log('⏸️ Pausing video:', video.title);
                try {
                    player.pause();
                    setIsPlaying(false);
                } catch {
                    // Player may already be disposed
                    console.log('⚠️ Cannot pause, player disposed');
                }
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [isActive, player, video.id, video.title, isImage]);

    // Cleanup player when component unmounts (only for videos)
    useEffect(() => {
        if (isImage) return;

        return () => {
            try {
                console.log('🧹 Cleaning up video player:', video.title);
                player.pause();
                player.replace(''); // Clear the video source
            } catch {
                // Ignore errors during cleanup - player may already be disposed
                console.log('⚠️ Player already disposed:', video.title);
            }
        };
    }, [player, video.title, isImage]);

    const handleMuteToggle = () => {
        player.muted = !isMuted;
        setIsMuted(!isMuted);
    };

    const handleLike = useCallback(async () => {
        const newLiked = !isLiked;
        const previousLiked = isLiked;
        const previousCount = likesCount;

        // Optimistic update
        setIsLiked(newLiked);
        setLikesCount(newLiked ? likesCount + 1 : likesCount - 1);

        try {
            // Call API
            if (newLiked) {
                await videoService.likeVideo(video.id);
            } else {
                await videoService.unlikeVideo(video.id);
            }
            onLike?.();
        } catch (error) {
            // Revert on error
            console.error('Like error:', error);
            setIsLiked(previousLiked);
            setLikesCount(previousCount);
        }
    }, [isLiked, likesCount, video.id, onLike]);

    const handleSave = useCallback(async () => {
        const newSaved = !isSaved;
        const previousSaved = isSaved;

        // Optimistic update
        setIsSaved(newSaved);

        try {
            // Call API
            if (newSaved) {
                await videoService.saveVideo(video.id);
            } else {
                await videoService.unsaveVideo(video.id);
            }
        } catch (error) {
            // Revert on error
            console.error('Save error:', error);
            setIsSaved(previousSaved);
        }
    }, [isSaved, video.id]);

    const handleDoubleTap = useCallback(() => {
        const now = Date.now();
        const DOUBLE_TAP_DELAY = 300;

        if (now - lastTap.current < DOUBLE_TAP_DELAY) {
            // Double tap detected - toggle like/unlike
            handleLike();

            // Animate heart only when liking (not when unliking)
            if (!isLiked) {
                likeAnimation.setValue(0);
                Animated.spring(likeAnimation, {
                    toValue: 1,
                    useNativeDriver: true,
                    friction: 3,
                }).start(() => {
                    likeAnimation.setValue(0);
                });
            }
        }
        lastTap.current = now;
    }, [isLiked, handleLike, likeAnimation]);

    const formatCount = (count: number): string => {
        if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
        if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
        return count.toString();
    };

    return (
        <View style={styles.container}>
            {/* Video or Image */}
            <Pressable style={styles.videoContainer} onPress={handleDoubleTap}>
                {isImage ? (
                    // Display image for duration=0
                    <Image
                        source={{ uri: video.videoUrl }}
                        style={styles.video}
                        resizeMode="cover"
                    />
                ) : (
                    // Display video for duration>0
                    <VideoView
                        player={player}
                        style={styles.video}
                        contentFit="cover"
                        nativeControls={false}
                    />
                )}

                {/* Double Tap Like Animation */}
                <Animated.View
                    style={[
                        styles.likeAnimation,
                        {
                            opacity: likeAnimation,
                            transform: [
                                {
                                    scale: likeAnimation.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0, 1],
                                    }),
                                },
                            ],
                        },
                    ]}
                    pointerEvents="none"
                >
                    <Text style={styles.likeAnimationIcon}>❤️</Text>
                </Animated.View>

                {/* Play/Pause Indicator */}
                {!isPlaying && (
                    <View style={styles.playIndicator}>
                        <Text style={styles.playIcon}>▶️</Text>
                    </View>
                )}
            </Pressable>

            {/* Right Side Actions */}
            <View style={styles.rightActions}>
                {/* User Avatar with Follow Button */}
                <TouchableOpacity
                    style={styles.avatarContainer}
                    onPress={onFollow}
                >
                    <Avatar uri={video.user.avatar} size="md" />
                    <View style={styles.followButton}>
                        <Ionicons name="add" size={16} color="#fff" />
                    </View>
                </TouchableOpacity>

                {/* Like Button */}
                <View style={styles.actionItem}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleLike}
                    >
                        <Ionicons
                            name={isLiked ? 'heart' : 'heart-outline'}
                            size={36}
                            color={isLiked ? '#ff2d55' : '#fff'}
                        />
                    </TouchableOpacity>
                    <Text style={styles.actionCount}>
                        {formatCount(likesCount)}
                    </Text>
                </View>

                {/* Comment Button */}
                <View style={styles.actionItem}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={onComment}
                    >
                        <Ionicons
                            name="chatbubble-outline"
                            size={32}
                            color="#fff"
                        />
                    </TouchableOpacity>
                    <Text style={styles.actionCount}>
                        {formatCount(video.commentsCount)}
                    </Text>
                </View>

                {/* Share Button */}
                <View style={styles.actionItem}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={onShare}
                    >
                        <Ionicons
                            name="arrow-redo-outline"
                            size={32}
                            color="#fff"
                        />
                    </TouchableOpacity>
                    <Text style={styles.actionCount}>
                        {formatCount(video.sharesCount)}
                    </Text>
                </View>

                {/* Save/Bookmark Button */}
                <View style={styles.actionItem}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleSave}
                    >
                        <Ionicons
                            name={isSaved ? 'bookmark' : 'bookmark-outline'}
                            size={32}
                            color={isSaved ? '#ffc107' : '#fff'}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Bottom Info */}
            <View style={styles.bottomInfo}>
                <Text style={styles.username}>@{video.user.username}</Text>
                {video.description && (
                    <Text style={styles.description} numberOfLines={2}>
                        {video.description}
                    </Text>
                )}
                {video.hashtags && video.hashtags.length > 0 && (
                    <Text style={styles.hashtags}>
                        {video.hashtags.map((tag) => `#${tag}`).join(' ')}
                    </Text>
                )}
                {video.music && (
                    <View style={styles.musicBar}>
                        <Ionicons name="musical-notes" size={14} color="#fff" />
                        <Text style={styles.musicText} numberOfLines={1}>
                            {video.music.title} - {video.music.artist}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        backgroundColor: '#000',
    },
    videoContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    video: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    playIndicator: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderRadius: 50,
        width: 80,
        height: 80,
    },
    playIcon: {
        fontSize: 40,
    },
    rightActions: {
        position: 'absolute',
        right: 12,
        bottom: 80,
        alignItems: 'center',
        gap: 24,
        zIndex: 10,
    },
    avatarContainer: {
        position: 'relative',
        alignItems: 'center',
    },
    followButton: {
        position: 'absolute',
        bottom: -8,
        backgroundColor: '#fe2c55',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#000',
    },
    actionItem: {
        alignItems: 'center',
        gap: 4,
    },
    actionButton: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionCount: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    bottomInfo: {
        position: 'absolute',
        bottom: 80,
        left: 12,
        right: 80,
        zIndex: 10,
    },
    username: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    description: {
        color: '#fff',
        fontSize: 14,
        marginBottom: 8,
        lineHeight: 20,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    hashtags: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    musicBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        gap: 6,
    },
    musicText: {
        color: '#fff',
        fontSize: 12,
        maxWidth: SCREEN_WIDTH - 150,
    },
    // Like Animation
    likeAnimation: {
        position: 'absolute',
        alignSelf: 'center',
        top: '40%',
    },
    likeAnimationIcon: {
        fontSize: 100,
    },
});
