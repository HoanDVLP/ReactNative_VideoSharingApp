/**
 * Comments Bottom Sheet
 * Modal hiển thị comments của video với API integration
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';
import { type Comment } from '@/src/types';
import { CommentItem } from './CommentItem';
import { videoService } from '@/src/services/videoService';

interface CommentsBottomSheetProps {
    videoId: string;
    initialCount: number;
    onClose: () => void;
    onCommentAdded?: () => void;
}

export const CommentsBottomSheet: React.FC<CommentsBottomSheetProps> = ({
    videoId,
    initialCount,
    onClose,
    onCommentAdded,
}) => {
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const loadComments = async () => {
        try {
            setLoading(true);
            const response = await videoService.getComments(videoId);
            if (response.success && response.data) {
                setComments(response.data.comments);
            }
        } catch (error) {
            console.error('Load comments error:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComments();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videoId]);

    const handleSend = async () => {
        if (!commentText.trim() || submitting) return;

        try {
            setSubmitting(true);
            const response = await videoService.addComment(
                videoId,
                commentText.trim(),
            );

            if (response.success && response.data) {
                // Add new comment to top
                setComments([response.data, ...comments]);
                setCommentText('');
                onCommentAdded?.();
            }
        } catch (error) {
            console.error('Add comment error:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleLikeComment = (commentId: string) => {
        // Optimistic update
        setComments(
            comments.map((comment) => {
                if (comment.id === commentId) {
                    return {
                        ...comment,
                        isLiked: !comment.isLiked,
                        likesCount: comment.isLiked
                            ? comment.likesCount - 1
                            : comment.likesCount + 1,
                    };
                }
                return comment;
            }),
        );

        // TODO: Call API to like/unlike comment
    };

    const handleReply = async (parentId: string, text: string) => {
        try {
            setSubmitting(true);
            const response = await videoService.addComment(
                videoId,
                text.trim(),
                parentId, // Pass parentId for reply
            );

            if (response.success && response.data) {
                // Update comments list to include new reply
                setComments(
                    comments.map((comment) => {
                        if (comment.id === parentId) {
                            return {
                                ...comment,
                                repliesCount: (comment.repliesCount || 0) + 1,
                                replies: [
                                    ...(comment.replies || []),
                                    response.data!,
                                ],
                            };
                        }
                        return comment;
                    }),
                );
                onCommentAdded?.();
            }
        } catch (error) {
            console.error('Reply error:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const renderComment = ({ item }: { item: Comment }) => (
        <CommentItem
            comment={item}
            onLike={handleLikeComment}
            onReply={handleReply}
            level={0}
        />
    );

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.handle} />
                <Text style={styles.title}>
                    {loading
                        ? 'Loading...'
                        : `${comments.length} ${
                              comments.length === 1 ? 'comment' : 'comments'
                          }`}
                </Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
            </View>

            {/* Comments List */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF3B5C" />
                </View>
            ) : (
                <FlatList
                    data={comments}
                    renderItem={renderComment}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>
                                No comments yet
                            </Text>
                            <Text style={styles.emptySubtext}>
                                Be the first to comment!
                            </Text>
                        </View>
                    }
                />
            )}

            {/* Input */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Add a comment..."
                    placeholderTextColor={AppColors.neutral.gray400}
                    value={commentText}
                    onChangeText={setCommentText}
                    multiline
                    maxLength={500}
                />
                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        !commentText.trim() && styles.sendButtonDisabled,
                    ]}
                    onPress={handleSend}
                    disabled={!commentText.trim()}
                >
                    <Text style={styles.sendIcon}>➤</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.light.background,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.base,
        paddingHorizontal: Spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.light.border,
    },
    handle: {
        position: 'absolute',
        top: Spacing.sm,
        width: 40,
        height: 4,
        backgroundColor: AppColors.neutral.gray300,
        borderRadius: 2,
    },
    title: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
    },
    closeButton: {
        position: 'absolute',
        right: Spacing.base,
        padding: Spacing.xs,
    },
    closeIcon: {
        fontSize: 24,
        color: AppColors.neutral.gray600,
    },
    listContent: {
        padding: Spacing.base,
    },
    commentItem: {
        flexDirection: 'row',
        marginBottom: Spacing.base,
        gap: Spacing.md,
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    username: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
        marginRight: Spacing.sm,
    },
    timestamp: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray500,
    },
    commentText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray700,
        lineHeight: Typography.lineHeight.sm,
    },
    repliesButton: {
        marginTop: Spacing.xs,
    },
    repliesText: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray600,
        fontWeight: Typography.fontWeight.medium,
    },
    likeButton: {
        alignItems: 'center',
        gap: 2,
    },
    likeIcon: {
        fontSize: 20,
    },
    likeCount: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray600,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        padding: Spacing.base,
        borderTopWidth: 1,
        borderTopColor: AppColors.light.border,
        backgroundColor: AppColors.neutral.white,
        gap: Spacing.sm,
    },
    input: {
        flex: 1,
        backgroundColor: AppColors.neutral.gray50,
        borderRadius: BorderRadius.lg,
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.sm,
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray900,
        maxHeight: 100,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: AppColors.primary.main,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: AppColors.neutral.gray300,
    },
    sendIcon: {
        fontSize: 20,
        color: AppColors.neutral.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        paddingVertical: 64,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: Typography.fontSize.base,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray500,
        marginBottom: Spacing.xs,
    },
    emptySubtext: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray400,
    },
});
