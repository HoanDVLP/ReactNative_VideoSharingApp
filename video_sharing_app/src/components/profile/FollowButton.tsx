/**
 * FollowButton Component
 * Button với animation cho follow/unfollow
 */

import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import {
    AppColors,
    Typography,
    Spacing,
    BorderRadius,
} from '@/src/constants/theme';

interface FollowButtonProps {
    isFollowing: boolean;
    onPress: () => void;
    loading?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export const FollowButton: React.FC<FollowButtonProps> = ({
    isFollowing,
    onPress,
    loading = false,
    size = 'md',
}) => {
    const sizeStyles = {
        sm: styles.buttonSm,
        md: styles.buttonMd,
        lg: styles.buttonLg,
    };

    const textSizeStyles = {
        sm: styles.textSm,
        md: styles.textMd,
        lg: styles.textLg,
    };

    return (
        <TouchableOpacity
            style={[
                styles.button,
                sizeStyles[size],
                isFollowing ? styles.buttonFollowing : styles.buttonFollow,
            ]}
            onPress={onPress}
            disabled={loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={
                        isFollowing
                            ? AppColors.neutral.gray600
                            : AppColors.neutral.white
                    }
                />
            ) : (
                <Text
                    style={[
                        styles.text,
                        textSizeStyles[size],
                        isFollowing ? styles.textFollowing : styles.textFollow,
                    ]}
                >
                    {isFollowing ? 'Following' : 'Follow'}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BorderRadius.md,
        borderWidth: 1,
    },
    buttonFollow: {
        backgroundColor: AppColors.primary.main,
        borderColor: AppColors.primary.main,
    },
    buttonFollowing: {
        backgroundColor: AppColors.neutral.white,
        borderColor: AppColors.neutral.gray300,
    },
    // Sizes
    buttonSm: {
        paddingVertical: Spacing.xs,
        paddingHorizontal: Spacing.base,
        minWidth: 80,
    },
    buttonMd: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg,
        minWidth: 100,
    },
    buttonLg: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xl,
        minWidth: 120,
    },
    // Text
    text: {
        fontWeight: Typography.fontWeight.semiBold,
    },
    textFollow: {
        color: AppColors.neutral.white,
    },
    textFollowing: {
        color: AppColors.neutral.gray600,
    },
    textSm: {
        fontSize: Typography.fontSize.sm,
    },
    textMd: {
        fontSize: Typography.fontSize.base,
    },
    textLg: {
        fontSize: Typography.fontSize.lg,
    },
});
