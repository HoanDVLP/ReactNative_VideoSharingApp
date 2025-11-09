/**
 * Badge Component
 * Hiển thị badge cho notifications, counts, labels
 */

import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import {
    AppColors,
    Typography,
    BorderRadius,
    Spacing,
} from '@/src/constants/theme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
    label?: string | number;
    variant?: BadgeVariant;
    size?: BadgeSize;
    dot?: boolean;
    style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
    label,
    variant = 'primary',
    size = 'md',
    dot = false,
    style,
}) => {
    if (dot) {
        return (
            <View
                style={[
                    styles.dot,
                    styles[`dot_${variant}`],
                    size === 'sm' && styles.dotSm,
                    style,
                ]}
            />
        );
    }

    return (
        <View
            style={[
                styles.badge,
                styles[variant],
                styles[`size_${size}`],
                style,
            ]}
        >
            <Text style={[styles.text, styles[`text_${size}`]]}>{label}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
    },

    // Variants
    primary: {
        backgroundColor: AppColors.primary.main,
    },
    success: {
        backgroundColor: AppColors.success,
    },
    warning: {
        backgroundColor: AppColors.warning,
    },
    error: {
        backgroundColor: AppColors.error,
    },
    info: {
        backgroundColor: AppColors.info,
    },

    // Sizes
    size_sm: {
        minWidth: 18,
        height: 18,
    },
    size_md: {
        minWidth: 24,
        height: 24,
    },

    text: {
        color: AppColors.neutral.white,
        fontWeight: Typography.fontWeight.bold,
    },
    text_sm: {
        fontSize: 10,
    },
    text_md: {
        fontSize: Typography.fontSize.xs,
    },

    // Dot variant
    dot: {
        width: 8,
        height: 8,
        borderRadius: BorderRadius.full,
    },
    dotSm: {
        width: 6,
        height: 6,
    },
    dot_primary: {
        backgroundColor: AppColors.primary.main,
    },
    dot_success: {
        backgroundColor: AppColors.success,
    },
    dot_warning: {
        backgroundColor: AppColors.warning,
    },
    dot_error: {
        backgroundColor: AppColors.error,
    },
    dot_info: {
        backgroundColor: AppColors.info,
    },
});
