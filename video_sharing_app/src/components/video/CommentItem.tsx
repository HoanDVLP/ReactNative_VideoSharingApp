/**
 * CommentItem Component
 * Component hiển thị một comment với reply functionality
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';
import { type Comment } from '@/src/types';
import { Avatar } from '../common';

interface CommentItemProps {
    comment: Comment;
    onLike: (commentId: string) => void;
    onReply: (commentId: string, text: string) => void;
    level?: number; // Nesting level (0 = top level, 1 = reply, etc.)
}

export const CommentItem: React.FC<CommentItemProps> = ({
    comment,
    onLike,
    onReply,
    level = 0,
}) => {
    const [showReplyInput, setShowReplyInput] = useState(false);
    const [showReplies, setShowReplies] = useState(false);
    const [replyText, setReplyText] = useState('');

    const formatTimeAgo = (dateString: string): string => {
        const now = new Date();
        const date = new Date(dateString);
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    };

    const handleSendReply = () => {
        if (replyText.trim()) {
            onReply(comment.id, replyText);
            setReplyText('');
            setShowReplyInput(false);
            setShowReplies(true); // Show replies after sending
        }
    };

    const marginLeft = level * 40; // Indent replies

    return (
        <View style={[styles.container, { marginLeft }]}>
            <View style={styles.commentItem}>
                <Avatar uri={comment.user.avatar} size="sm" />

                <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                        <Text style={styles.username}>
                            {comment.user.username}
                        </Text>
                        <Text style={styles.timestamp}>
                            {formatTimeAgo(comment.createdAt)}
                        </Text>
                    </View>

                    <Text style={styles.commentText}>{comment.content}</Text>

                    {/* Action Buttons */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => setShowReplyInput(!showReplyInput)}
                        >
                            <Text style={styles.actionText}>Reply</Text>
                        </TouchableOpacity>

                        {comment.repliesCount && comment.repliesCount > 0 && (
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => setShowReplies(!showReplies)}
                            >
                                {/* prettier-ignore */}
                                <Text style={styles.actionText}>
                                    {showReplies ? 'Hide' : 'View'} {comment.repliesCount} {comment.repliesCount === 1 ? 'reply' : 'replies'}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Like Button */}
                <TouchableOpacity
                    style={styles.likeButton}
                    onPress={() => onLike(comment.id)}
                >
                    <Text style={styles.likeIcon}>
                        {comment.isLiked ? '♥' : '♡'}
                    </Text>
                    {comment.likesCount > 0 && (
                        <Text style={styles.likeCount}>
                            {comment.likesCount}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Reply Input */}
            {showReplyInput && (
                <View style={styles.replyInputContainer}>
                    <Avatar size="xs" />
                    <TextInput
                        style={styles.replyInput}
                        placeholder={`Reply to ${comment.user.username}...`}
                        value={replyText}
                        onChangeText={setReplyText}
                        multiline
                        autoFocus
                    />
                    <TouchableOpacity
                        style={styles.sendButton}
                        onPress={handleSendReply}
                        disabled={!replyText.trim()}
                    >
                        <Text
                            style={[
                                styles.sendButtonText,
                                !replyText.trim() &&
                                    styles.sendButtonTextDisabled,
                            ]}
                        >
                            Send
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Nested Replies */}
            {showReplies && comment.replies && comment.replies.length > 0 && (
                <View style={styles.repliesContainer}>
                    {comment.replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            onLike={onLike}
                            onReply={onReply}
                            level={level + 1}
                        />
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    commentItem: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.xs,
    },
    username: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.neutral.gray900,
    },
    timestamp: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray500,
    },
    commentText: {
        fontSize: Typography.fontSize.sm,
        color: AppColors.neutral.gray800,
        lineHeight: 20,
    },
    actions: {
        flexDirection: 'row',
        gap: Spacing.base,
        marginTop: Spacing.xs,
    },
    actionButton: {
        paddingVertical: Spacing.xs,
    },
    actionText: {
        fontSize: Typography.fontSize.xs,
        fontWeight: Typography.fontWeight.medium,
        color: AppColors.neutral.gray600,
    },
    likeButton: {
        alignItems: 'center',
        gap: Spacing.xs,
    },
    likeIcon: {
        fontSize: 16,
    },
    likeCount: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray600,
    },
    replyInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginTop: Spacing.sm,
        paddingLeft: 32, // Align with comment text
        paddingRight: Spacing.sm,
    },
    replyInput: {
        flex: 1,
        backgroundColor: AppColors.neutral.gray50,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        fontSize: Typography.fontSize.sm,
        maxHeight: 80,
    },
    sendButton: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    sendButtonText: {
        fontSize: Typography.fontSize.sm,
        fontWeight: Typography.fontWeight.semiBold,
        color: AppColors.primary.main,
    },
    sendButtonTextDisabled: {
        color: AppColors.neutral.gray400,
    },
    repliesContainer: {
        marginTop: Spacing.sm,
    },
});
