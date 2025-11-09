/**
 * Custom Button Component
 * Button tái sử dụng với nhiều variants
 */

import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    type TouchableOpacityProps,
    type TextStyle,
} from 'react-native';
import {
    AppColors,
    Typography,
    BorderRadius,
    Spacing,
} from '@/src/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    loading?: boolean;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({
    title,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    disabled = false,
    icon,
    iconPosition = 'left',
    style,
    ...props
}) => {
    const buttonStyles = [
        styles.base,
        styles[variant],
        styles[`size_${size}`],
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
    ].filter(Boolean);

    const textStyles: TextStyle[] = [
        styles.text,
        styles[`text_${variant}`],
        styles[`text_${size}`],
    ];

    return (
        <TouchableOpacity
            style={buttonStyles}
            disabled={disabled || loading}
            activeOpacity={0.7}
            {...props}
        >
            {loading ? (
                <ActivityIndicator
                    color={
                        variant === 'primary'
                            ? AppColors.neutral.white
                            : AppColors.primary.main
                    }
                />
            ) : (
                <>
                    {icon && iconPosition === 'left' && icon}
                    <Text style={textStyles}>{title}</Text>
                    {icon && iconPosition === 'right' && icon}
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    base: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        borderRadius: BorderRadius.lg,
    },

    // Variants
    primary: {
        backgroundColor: AppColors.primary.main,
    },
    secondary: {
        backgroundColor: AppColors.secondary.blue,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: AppColors.primary.main,
    },
    ghost: {
        backgroundColor: 'transparent',
    },
    danger: {
        backgroundColor: AppColors.error,
    },

    // Sizes
    size_sm: {
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.base,
        minHeight: 36,
    },
    size_md: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        minHeight: 44,
    },
    size_lg: {
        paddingVertical: Spacing.base,
        paddingHorizontal: Spacing.xl,
        minHeight: 52,
    },

    fullWidth: {
        width: '100%',
    },

    disabled: {
        opacity: 0.5,
    },

    // Text styles
    text: {
        fontWeight: Typography.fontWeight.semiBold,
    },
    text_primary: {
        color: AppColors.neutral.white,
    },
    text_secondary: {
        color: AppColors.neutral.white,
    },
    text_outline: {
        color: AppColors.primary.main,
    },
    text_ghost: {
        color: AppColors.primary.main,
    },
    text_danger: {
        color: AppColors.neutral.white,
    },

    text_sm: {
        fontSize: Typography.fontSize.sm,
    },
    text_md: {
        fontSize: Typography.fontSize.base,
    },
    text_lg: {
        fontSize: Typography.fontSize.lg,
    },
});
