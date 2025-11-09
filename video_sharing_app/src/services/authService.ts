/**
 * Authentication Service
 * Handle login, register, token management
 */

import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '@/src/config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@auth_token';
const REFRESH_TOKEN_KEY = '@refresh_token';
const USER_KEY = '@user_data';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    username: string;
    email: string;
    password: string;
    fullName: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        _id: string;
        username: string;
        email: string;
        fullName: string;
        avatar?: string;
        bio?: string;
        followersCount: number;
        followingCount: number;
        videosCount: number;
        likesCount: number;
    };
}

export interface User {
    _id: string;
    username: string;
    email: string;
    fullName: string;
    avatar?: string;
    bio?: string;
    followersCount: number;
    followingCount: number;
    videosCount: number;
    likesCount: number;
}

class AuthService {
    /**
     * Login user
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
        try {
            // Backend expects "username" field but can be email or username
            const loginData = {
                username: credentials.email, // Send email as username field
                password: credentials.password,
            };

            const response = await apiClient.post<any>(
                API_ENDPOINTS.LOGIN,
                loginData,
            );

            console.log(
                '✅ Login response:',
                JSON.stringify(response, null, 2),
            );

            if (response.success && response.data) {
                // Convert backend response format (id) to frontend format (_id)
                const user: User = {
                    _id: response.data.user.id || response.data.user._id,
                    username: response.data.user.username,
                    email: response.data.user.email,
                    fullName: response.data.user.fullName,
                    avatar: response.data.user.avatar,
                    bio: response.data.user.bio || '',
                    followersCount: response.data.user.followersCount || 0,
                    followingCount: response.data.user.followingCount || 0,
                    videosCount: 0, // Backend doesn't return this on login
                    likesCount: response.data.user.likesCount || 0,
                };

                console.log(
                    '📝 User object to save:',
                    JSON.stringify(user, null, 2),
                );

                await this.saveTokens(
                    response.data.accessToken,
                    response.data.refreshToken,
                );
                await this.saveUser(user);

                console.log('💾 User saved to AsyncStorage');

                apiClient.setToken(response.data.accessToken);

                return {
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                    user,
                };
            }

            throw new Error(response.error || 'Login failed');
        } catch (error: any) {
            console.error('❌ Login error details:', error);
            console.error('❌ Error message:', error.message);
            console.error('❌ Error stack:', error.stack);
            throw error;
        }
    }

    /**
     * Register new user
     */
    async register(data: RegisterData): Promise<AuthResponse> {
        const response = await apiClient.post<any>(
            API_ENDPOINTS.REGISTER,
            data,
        );

        if (response.success && response.data) {
            // Convert backend response format (id) to frontend format (_id)
            const user: User = {
                _id: response.data.user.id || response.data.user._id,
                username: response.data.user.username,
                email: response.data.user.email,
                fullName: response.data.user.fullName,
                avatar: response.data.user.avatar,
                bio: response.data.user.bio || '',
                followersCount: response.data.user.followersCount || 0,
                followingCount: response.data.user.followingCount || 0,
                videosCount: 0, // Backend doesn't return this on register
                likesCount: response.data.user.likesCount || 0,
            };

            await this.saveTokens(
                response.data.accessToken,
                response.data.refreshToken,
            );
            await this.saveUser(user);
            apiClient.setToken(response.data.accessToken);

            return {
                accessToken: response.data.accessToken,
                refreshToken: response.data.refreshToken,
                user,
            };
        }

        throw new Error(response.error || 'Registration failed');
    }

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        await AsyncStorage.multiRemove([
            TOKEN_KEY,
            REFRESH_TOKEN_KEY,
            USER_KEY,
        ]);
        apiClient.clearToken();
    }

    /**
     * Get current user from backend
     */
    async getCurrentUser(): Promise<User> {
        console.log('🔄 Calling /me API...');
        const response = await apiClient.get<any>(API_ENDPOINTS.ME);
        console.log('📡 /me API response:', JSON.stringify(response, null, 2));

        if (response.success && response.data) {
            // Convert backend format (id) to frontend format (_id)
            const userId = response.data.user.id || response.data.user._id;
            console.log('🆔 User ID from backend:', userId, typeof userId);

            // Validate userId is not "me"
            if (!userId || userId === 'me' || typeof userId !== 'string') {
                console.error('❌ Invalid user ID from backend:', userId);
                throw new Error('Invalid user ID received from backend');
            }

            const user: User = {
                _id: userId,
                username: response.data.user.username,
                email: response.data.user.email,
                fullName: response.data.user.fullName,
                avatar: response.data.user.avatar,
                bio: response.data.user.bio || '',
                followersCount: response.data.user.followersCount || 0,
                followingCount: response.data.user.followingCount || 0,
                videosCount: 0,
                likesCount: response.data.user.likesCount || 0,
            };

            console.log(
                '✅ getCurrentUser result:',
                JSON.stringify(user, null, 2),
            );
            await this.saveUser(user);
            console.log('💾 User saved to AsyncStorage via getCurrentUser');
            return user;
        }

        throw new Error(response.error || 'Failed to get user');
    }

    /**
     * Refresh access token
     */
    async refreshToken(): Promise<string> {
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
            throw new Error('No refresh token');
        }

        const response = await apiClient.post<{
            accessToken: string;
            refreshToken: string;
        }>(API_ENDPOINTS.REFRESH_TOKEN, {
            refreshToken,
        });

        if (response.success && response.data) {
            await this.saveTokens(
                response.data.accessToken,
                response.data.refreshToken,
            );
            apiClient.setToken(response.data.accessToken);
            return response.data.accessToken;
        }

        throw new Error(response.error || 'Token refresh failed');
    }

    /**
     * Check if user is authenticated
     */
    async isAuthenticated(): Promise<boolean> {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        return !!token;
    }

    /**
     * Get stored access token
     */
    async getAccessToken(): Promise<string | null> {
        return await AsyncStorage.getItem(TOKEN_KEY);
    }

    /**
     * Get stored user data
     */
    async getStoredUser(): Promise<User | null> {
        const userData = await AsyncStorage.getItem(USER_KEY);
        if (!userData) return null;

        const user = JSON.parse(userData);

        // Check if stored user has invalid _id (like "me" from old cache)
        if (!user._id || user._id === 'me') {
            console.warn('⚠️ Invalid stored user data, clearing cache...');
            await AsyncStorage.removeItem(USER_KEY);
            return null;
        }

        return user;
    }

    /**
     * Store/Update user data
     */
    async storeUser(user: User): Promise<void> {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    /**
     * Save tokens to storage
     */
    private async saveTokens(
        accessToken: string,
        refreshToken: string,
    ): Promise<void> {
        await AsyncStorage.multiSet([
            [TOKEN_KEY, accessToken],
            [REFRESH_TOKEN_KEY, refreshToken],
        ]);
    }

    /**
     * Save user data to storage
     */
    private async saveUser(user: User): Promise<void> {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    /**
     * Initialize auth on app start
     */
    async initialize(): Promise<void> {
        const token = await this.getAccessToken();
        if (token) {
            apiClient.setToken(token);
        }
    }
}

export const authService = new AuthService();
