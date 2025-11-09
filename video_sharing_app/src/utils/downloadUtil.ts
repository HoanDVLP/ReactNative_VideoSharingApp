/**
 * Download Utility
 * Utility functions để download video và ảnh
 */

import { Platform, Alert, Linking } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

/**
 * Request permission để truy cập media library
 */
export const requestMediaLibraryPermission = async (): Promise<boolean> => {
    try {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        return status === 'granted';
    } catch (error) {
        console.error('Permission error:', error);
        return false;
    }
};

/**
 * Download video về máy
 */
export const downloadVideo = async (
    videoUrl: string,
    videoTitle: string = 'video',
): Promise<boolean> => {
    try {
        // Check permission
        const hasPermission = await requestMediaLibraryPermission();
        if (!hasPermission) {
            Alert.alert(
                'Permission Required',
                'Please grant media library permission to download videos',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Open Settings',
                        onPress: () => Linking.openSettings(),
                    },
                ],
            );
            return false;
        }

        if (Platform.OS === 'web') {
            // Web download
            const link = document.createElement('a');
            link.href = videoUrl;
            link.download = `${videoTitle}.mp4`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            Alert.alert('Success', 'Video download started');
            return true;
        } else {
            // Mobile download
            const filename = `${videoTitle.replace(
                /[^a-z0-9]/gi,
                '_',
            )}_${Date.now()}.mp4`;
            const downloadPath = `${FileSystem.documentDirectory}${filename}`;

            Alert.alert(
                'Downloading',
                'Please wait while the video is being downloaded...',
            );

            const downloadResumable = FileSystem.createDownloadResumable(
                videoUrl,
                downloadPath,
                {},
                (downloadProgress) => {
                    const progress =
                        downloadProgress.totalBytesWritten /
                        downloadProgress.totalBytesExpectedToWrite;
                    console.log(
                        `Download progress: ${(progress * 100).toFixed(2)}%`,
                    );
                },
            );

            const result = await downloadResumable.downloadAsync();

            if (result && result.uri) {
                // Save to media library
                const asset = await MediaLibrary.createAssetAsync(result.uri);
                await MediaLibrary.createAlbumAsync(
                    'YourAppName',
                    asset,
                    false,
                );

                Alert.alert('Success', 'Video saved to gallery!');
                return true;
            }
        }

        return false;
    } catch (error) {
        console.error('Download error:', error);
        Alert.alert('Error', 'Failed to download video. Please try again.');
        return false;
    }
};

/**
 * Download ảnh về máy
 */
export const downloadImage = async (
    imageUrl: string,
    imageName: string = 'image',
): Promise<boolean> => {
    try {
        const hasPermission = await requestMediaLibraryPermission();
        if (!hasPermission) {
            Alert.alert(
                'Permission Required',
                'Please grant media library permission to download images',
            );
            return false;
        }

        if (Platform.OS === 'web') {
            const link = document.createElement('a');
            link.href = imageUrl;
            link.download = `${imageName}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            Alert.alert('Success', 'Image download started');
            return true;
        } else {
            const filename = `${imageName.replace(
                /[^a-z0-9]/gi,
                '_',
            )}_${Date.now()}.jpg`;
            const downloadPath = `${FileSystem.documentDirectory}${filename}`;

            const result = await FileSystem.downloadAsync(
                imageUrl,
                downloadPath,
            );

            if (result.uri) {
                const asset = await MediaLibrary.createAssetAsync(result.uri);
                await MediaLibrary.createAlbumAsync(
                    'YourAppName',
                    asset,
                    false,
                );

                Alert.alert('Success', 'Image saved to gallery!');
                return true;
            }
        }

        return false;
    } catch (error) {
        console.error('Download error:', error);
        Alert.alert('Error', 'Failed to download image. Please try again.');
        return false;
    }
};

/**
 * Get download progress callback
 */
export const createDownloadProgressCallback = (
    onProgress: (progress: number) => void,
) => {
    return (downloadProgress: FileSystem.DownloadProgressData) => {
        const progress =
            downloadProgress.totalBytesWritten /
            downloadProgress.totalBytesExpectedToWrite;
        onProgress(progress);
    };
};

export default {
    downloadVideo,
    downloadImage,
    requestMediaLibraryPermission,
    createDownloadProgressCallback,
};
