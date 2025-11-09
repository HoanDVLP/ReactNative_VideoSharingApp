/**
 * App Constants
 * Các hằng số dùng trong app
 */

export const APP_NAME = 'Video Sharing App';

export const API_BASE_URL = __DEV__
    ? 'http://localhost:3000/api'
    : 'https://api.videosharingapp.com';

/**
 * Categories cho Browse Topics
 */
export const BROWSE_CATEGORIES = [
    { id: 'sports', name: 'Sports', icon: '🚴' },
    { id: 'podcasts', name: 'Podcasts', icon: '🎙️' },
    { id: 'news', name: 'News', icon: '📰' },
    { id: 'travel', name: 'Travel', icon: '🌐' },
    { id: 'health', name: 'Health', icon: '💜' },
    { id: 'weather', name: 'Weather', icon: '🌤️' },
    { id: 'art', name: 'Art', icon: '🎨' },
    { id: 'more', name: '+20 Topics', icon: '+20' },
] as const;

/**
 * Tab names
 */
export const TAB_NAMES = {
    HOME: 'Home',
    SEARCH: 'Search',
    UPLOAD: 'Upload',
    NOTIFICATIONS: 'Friends',
    PROFILE: 'My profile',
} as const;

/**
 * Video settings
 */
export const VIDEO_CONFIG = {
    MAX_DURATION: 180, // 3 minutes
    MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
    SUPPORTED_FORMATS: ['mp4', 'mov', 'avi'],
    THUMBNAIL_QUALITY: 0.8,
} as const;

/**
 * Pagination
 */
export const PAGINATION = {
    PAGE_SIZE: 20,
    INITIAL_PAGE: 1,
} as const;

/**
 * Regex patterns
 */
export const REGEX = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
    HASHTAG: /#[\w]+/g,
    MENTION: /@[\w]+/g,
} as const;

/**
 * Social media share URLs
 */
export const SOCIAL_SHARE = {
    FACEBOOK: 'https://www.facebook.com/sharer/sharer.php?u=',
    TWITTER: 'https://twitter.com/intent/tweet?url=',
    INSTAGRAM: 'instagram://library?AssetPath=',
} as const;
