/**
 * Root Layout
 * Layout gốc của app với theme provider và navigation stack
 */

import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { useEffect } from 'react';
import 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '@/src/services/authService';

export const unstable_settings = {
    anchor: '(tabs)',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    // Initialize auth token on app start and clear invalid cache
    useEffect(() => {
        const initializeApp = async () => {
            try {
                // Check for invalid cache and clear it
                const storedData = await AsyncStorage.getItem('user_data');
                if (storedData) {
                    const user = JSON.parse(storedData);
                    if (
                        user._id === 'me' ||
                        !user._id ||
                        user._id.length < 10
                    ) {
                        console.warn(
                            '⚠️ Detected invalid cache on app start, clearing...',
                        );
                        await AsyncStorage.clear();
                        console.log('✅ Cache cleared successfully');
                    }
                }
            } catch (e) {
                console.error('Error checking cache:', e);
            }

            authService.initialize();
        };

        initializeApp();
    }, []);

    return (
        <ThemeProvider
            value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
        >
            <Stack>
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen
                    name="register"
                    options={{ headerShown: false }}
                />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                    name="user-profile"
                    options={{ headerShown: false }}
                />
            </Stack>
            <StatusBar style="auto" />
        </ThemeProvider>
    );
}
