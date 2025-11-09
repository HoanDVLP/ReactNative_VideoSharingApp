/**
 * Avatar Component
 * Hiển thị avatar của user với các sizes
 */

import React from 'react';
import { View, Image, Text, StyleSheet, type ViewStyle } from 'react-native';
import { AppColors, BorderRadius } from '@/src/constants/theme';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
    uri?: string;
    size?: AvatarSize;
    showBorder?: boolean;
    borderColor?: string;
    style?: ViewStyle;
}

const SIZES = {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
};

export const Avatar: React.FC<AvatarProps> = ({
    uri,
    size = 'md',
    showBorder = false,
    borderColor = AppColors.primary.main,
    style,
}) => {
    const avatarSize = SIZES[size];
    const borderWidth = showBorder ? 2 : 0;

    return (
        <View
            style={[
                styles.container,
                {
                    width: avatarSize + borderWidth * 2,
                    height: avatarSize + borderWidth * 2,
                    borderWidth,
                    borderColor: showBorder ? borderColor : 'transparent',
                },
                style,
            ]}
        >
            {uri ? (
                <Image
                    source={{ uri }}
                    style={[
                        styles.image,
                        {
                            width: avatarSize,
                            height: avatarSize,
                            borderRadius: avatarSize / 2,
                        },
                    ]}
                />
            ) : (
                <View
                    style={[
                        styles.placeholder,
                        {
                            width: avatarSize,
                            height: avatarSize,
                            borderRadius: avatarSize / 2,
                        },
                    ]}
                >
                    <Text style={styles.placeholderText}>👤</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        backgroundColor: AppColors.neutral.gray100,
    },
    placeholder: {
        backgroundColor: AppColors.neutral.gray200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        fontSize: 24,
    },
});
