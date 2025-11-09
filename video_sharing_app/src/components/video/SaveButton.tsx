/**
 * Save Button Component
 * Button để lưu/bỏ lưu video
 */

import React from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';

interface SaveButtonProps {
    isSaved: boolean;
    onPress: () => void;
    size?: 'sm' | 'md' | 'lg';
}

export const SaveButton: React.FC<SaveButtonProps> = ({
    isSaved,
    onPress,
    size = 'md',
}) => {
    const scaleValue = React.useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        // Animation khi bấm
        Animated.sequence([
            Animated.timing(scaleValue, {
                toValue: 0.8,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(scaleValue, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();

        onPress();
    };

    const getIconSize = () => {
        switch (size) {
            case 'sm':
                return styles.iconSm;
            case 'lg':
                return styles.iconLg;
            default:
                return styles.iconMd;
        }
    };

    return (
        <TouchableOpacity onPress={handlePress} style={styles.container}>
            <Animated.Text
                style={[
                    styles.icon,
                    getIconSize(),
                    { transform: [{ scale: scaleValue }] },
                ]}
            >
                {isSaved ? '🔖' : '🏷️'}
            </Animated.Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    icon: {
        textAlign: 'center',
    },
    iconSm: {
        fontSize: 20,
    },
    iconMd: {
        fontSize: 24,
    },
    iconLg: {
        fontSize: 28,
    },
});
