/**
 * MediaPicker Component
 * Component chọn ảnh/video từ thư viện hoặc camera
 */

import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Text,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AppColors, Spacing } from '@/src/constants/theme';

interface MediaPickerProps {
    mediaUri: string | null;
    onMediaSelected: (uri: string) => void;
}

export const MediaPicker: React.FC<MediaPickerProps> = ({
    mediaUri,
    onMediaSelected,
}) => {
    const requestPermissions = async () => {
        const { status } =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission needed',
                'Please grant permission to access your photos and videos',
            );
            return false;
        }
        return true;
    };

    const pickMedia = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.All,
                allowsEditing: true,
                aspect: [9, 16],
                quality: 0.8,
                videoMaxDuration: 60, // Max 60 seconds
            });

            if (!result.canceled && result.assets[0]) {
                const asset = result.assets[0];
                // Determine if it's video or image
                const mediaType = asset.type === 'video' ? 'video' : 'image';
                onMediaSelected(asset.uri, mediaType);
            }
        } catch (error) {
            console.error('Error picking media:', error);
            Alert.alert('Error', 'Failed to pick media');
        }
    };

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={pickMedia}
            activeOpacity={0.8}
        >
            {mediaUri ? (
                <Image
                    source={{ uri: mediaUri }}
                    style={styles.image}
                    resizeMode="cover"
                />
            ) : (
                <View style={styles.placeholder}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.iconText}>📷</Text>
                    </View>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        aspectRatio: 9 / 16,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: AppColors.neutral.gray100,
        marginBottom: Spacing.sm,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E0F2F7',
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: AppColors.light.background,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    iconText: {
        fontSize: 40,
    },
});
