/**
 * ShareBottomSheet Component
 * Modal để share video đến các platforms với chức năng thực tế
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    ScrollView,
    Share,
    Alert,
    Platform,
} from 'react-native';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';

interface ShareOption {
    id: string;
    name: string;
    icon: string;
    color: string;
}

interface ShareBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    videoId: string;
    videoTitle: string;
    onShare?: (platform: string) => void;
}

const shareOptions: ShareOption[] = [
    { id: 'facebook', name: 'Facebook', icon: '📘', color: '#1877F2' },
    { id: 'instagram', name: 'Instagram', icon: '📷', color: '#E4405F' },
    { id: 'twitter', name: 'Twitter', icon: '🐦', color: '#1DA1F2' },
    { id: 'whatsapp', name: 'WhatsApp', icon: '💬', color: '#25D366' },
    { id: 'messenger', name: 'Messenger', icon: '💬', color: '#0084FF' },
    { id: 'telegram', name: 'Telegram', icon: '✈️', color: '#0088CC' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵', color: '#000000' },
    {
        id: 'copy',
        name: 'Copy Link',
        icon: '🔗',
        color: AppColors.neutral.gray600,
    },
    { id: 'more', name: 'More', icon: '⋯', color: AppColors.neutral.gray600 },
];

export const ShareBottomSheet: React.FC<ShareBottomSheetProps> = ({
    visible,
    onClose,
    videoId,
    videoTitle,
    onShare,
}) => {
    const shareUrl = `https://yourapp.com/video/${videoId}`;

    const handleShare = async (platform: string) => {
        try {
            if (platform === 'copy') {
                // Copy to clipboard - using web API for now
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    await navigator.clipboard.writeText(shareUrl);
                    Alert.alert('Success', 'Link copied to clipboard');
                } else {
                    Alert.alert('Info', shareUrl);
                }
                onClose();
                return;
            }

            // Native Share API
            const message = `Check out this video: ${videoTitle}\n${shareUrl}`;

            const result = await Share.share({
                message,
                url: shareUrl,
                title: videoTitle,
            });

            if (result.action === Share.sharedAction) {
                onShare?.(platform);
            }

            onClose();
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={styles.container}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={(e) => e.stopPropagation()}
                    >
                        {/* Handle Bar */}
                        <View style={styles.handleBar} />

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Share to</Text>
                            <TouchableOpacity onPress={onClose}>
                                <Text style={styles.closeButton}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Share Options */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.optionsContainer}
                        >
                            {shareOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={styles.optionItem}
                                    onPress={() => handleShare(option.id)}
                                >
                                    <View
                                        style={[
                                            styles.optionIcon,
                                            {
                                                backgroundColor: `${option.color}15`,
                                            },
                                        ]}
                                    >
                                        <Text style={styles.optionIconText}>
                                            {option.icon}
                                        </Text>
                                    </View>
                                    <Text style={styles.optionName}>
                                        {option.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Actions */}
                        <View style={styles.actionsContainer}>
                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => handleShare('save')}
                            >
                                <Text style={styles.actionIcon}>💾</Text>
                                <Text style={styles.actionText}>
                                    Save Video
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => handleShare('report')}
                            >
                                <Text style={styles.actionIcon}>🚫</Text>
                                <Text style={styles.actionText}>Report</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => handleShare('notinterested')}
                            >
                                <Text style={styles.actionIcon}>👎</Text>
                                <Text style={styles.actionText}>
                                    Not Interested
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: AppColors.neutral.white,
        borderTopLeftRadius: BorderRadius.xl,
        borderTopRightRadius: BorderRadius.xl,
        paddingBottom: Spacing.xl,
    },
    handleBar: {
        width: 40,
        height: 4,
        backgroundColor: AppColors.neutral.gray300,
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.base,
        paddingBottom: Spacing.md,
    },
    title: {
        fontSize: Typography.fontSize.xl,
        fontWeight: Typography.fontWeight.bold,
        color: AppColors.neutral.gray900,
    },
    closeButton: {
        fontSize: 24,
        color: AppColors.neutral.gray600,
    },
    optionsContainer: {
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.md,
        gap: Spacing.lg,
    },
    optionItem: {
        alignItems: 'center',
        width: 70,
    },
    optionIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    optionIconText: {
        fontSize: 28,
    },
    optionName: {
        fontSize: Typography.fontSize.xs,
        color: AppColors.neutral.gray700,
        textAlign: 'center',
    },
    actionsContainer: {
        paddingHorizontal: Spacing.base,
        paddingTop: Spacing.lg,
        borderTopWidth: 1,
        borderTopColor: AppColors.light.border,
        marginTop: Spacing.md,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
    },
    actionIcon: {
        fontSize: 24,
        marginRight: Spacing.md,
    },
    actionText: {
        fontSize: Typography.fontSize.base,
        color: AppColors.neutral.gray900,
    },
});
