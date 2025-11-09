/**
 * Video related types
 * Định nghĩa các kiểu dữ liệu liên quan đến Video
 */

import { User } from './user.types';

export interface Video {
    id: string;
    title: string;
    description?: string;
    thumbnailUrl: string;
    videoUrl: string;
    duration: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    isLiked?: boolean;
    isSaved?: boolean;
    user: User;
    hashtags?: string[];
    music?: Music;
    createdAt: string;
    isLive?: boolean;
}

export interface Music {
    id: string;
    title: string;
    artist: string;
    thumbnailUrl: string;
    duration: number;
    audioUrl: string;
}

export interface Comment {
    id: string;
    user: User;
    content: string;
    likesCount: number;
    isLiked?: boolean;
    createdAt: string;
    repliesCount?: number;
    replies?: Comment[]; // Nested replies
    parentId?: string; // ID của comment cha nếu là reply
}

export interface Category {
    id: string;
    name: string;
    icon: string;
    color?: string;
}

export interface TrendingVideo extends Video {
    trendingRank?: number;
    category?: string;
}

export interface LiveStream extends Video {
    isLive: true;
    viewersCount: number;
    products?: Product[];
}

export interface Product {
    id: string;
    name: string;
    price: number;
    thumbnailUrl: string;
    stock: number;
}

export enum VideoFilter {
    FILM = 'Film',
    BLACK_WHITE = 'Black white',
    NATURAL = 'Natural',
    ART = 'Art',
    VINTAGE = 'Vintage',
    SPRING = 'Spring',
    BABY = 'Baby',
    CONTRAST = 'Contrast',
}

export enum VideoPrivacy {
    PUBLIC = 'All',
    FRIENDS = 'Friends',
    PRIVATE = 'Private',
}
