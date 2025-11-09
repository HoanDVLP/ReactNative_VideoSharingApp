/**
 * App Entry Point
 * Check auth and redirect to login or main app
 */

import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { authService } from '@/src/services/authService';

export default function Index() {
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            await authService.initialize();
            const isAuth = await authService.isAuthenticated();

            if (isAuth) {
                router.replace('/(tabs)');
            } else {
                router.replace('/login');
            }
        } catch (error) {
            console.error('Auth check error:', error);
            router.replace('/login');
        }
    };

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color="#fe2c55" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
