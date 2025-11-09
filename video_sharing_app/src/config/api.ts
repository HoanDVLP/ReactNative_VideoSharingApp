/**
 * API Configuration
 * Cấu hình API endpoints và base URL
 */

// IMPORTANT: For React Native to connect to backend
// Computer IP: 192.168.102.21
// Make sure backend is running on port 3000

const API_BASE_URL = __DEV__
    ? 'http://192.168.102.21:3000/api' // Your computer's IP
    : 'https://your-production-api.com/api';

export const API_CONFIG = {
    BASE_URL: API_BASE_URL,
    TIMEOUT: 30000,
};

export const API_ENDPOINTS = {
    // Auth
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh',
    ME: '/auth/me',

    // User
    USER_PROFILE: '/users/:id',
    UPDATE_PROFILE: '/users/:id',
    FOLLOW_USER: '/users/:id/follow',
    UNFOLLOW_USER: '/users/:id/follow', // DELETE method
    USER_FOLLOWERS: '/users/:id/followers',
    USER_FOLLOWING: '/users/:id/following',

    // Videos
    VIDEOS: '/videos', // GET for feed
    VIDEO_DETAIL: '/videos/:id',
    USER_VIDEOS: '/videos/user/:userId',
    LIKED_VIDEOS: '/videos/user/:userId/liked',
    SAVED_VIDEOS: '/videos/user/:userId/saved',
    CREATE_VIDEO: '/videos', // POST
    UPDATE_VIDEO: '/videos/:id', // PUT
    DELETE_VIDEO: '/videos/:id', // DELETE
    LIKE_VIDEO: '/videos/:id/like', // POST
    UNLIKE_VIDEO: '/videos/:id/like', // DELETE
    SAVE_VIDEO: '/videos/:id/save', // POST
    UNSAVE_VIDEO: '/videos/:id/save', // DELETE
    INCREMENT_VIEW: '/videos/:id/view', // POST

    // Comments
    VIDEO_COMMENTS: '/comments/video/:videoId', // GET
    ADD_COMMENT: '/comments/video/:videoId', // POST
    UPDATE_COMMENT: '/comments/:id', // PUT
    DELETE_COMMENT: '/comments/:id', // DELETE
    LIKE_COMMENT: '/comments/:id/like', // POST

    // Search
    SEARCH_USERS: '/search/users',
    SEARCH_VIDEOS: '/search/videos',
    SEARCH_HASHTAGS: '/search/hashtags',

    // Notifications
    NOTIFICATIONS: '/notifications',
    MARK_READ: '/notifications/:id/read',
    MARK_ALL_READ: '/notifications/read-all',
};

/**
 * Replace URL parameters
 * Example: replaceUrlParams('/users/:id', { id: '123' }) => '/users/123'
 */
export const replaceUrlParams = (
    url: string,
    params: Record<string, string | number>,
): string => {
    let result = url;
    Object.keys(params).forEach((key) => {
        result = result.replace(`:${key}`, String(params[key]));
    });
    return result;
};
