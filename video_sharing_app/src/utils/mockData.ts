/**
 * Mock Data - Dữ liệu giả cho development
 * Sẽ thay bằng API calls sau
 */

import {
    type User,
    type Video,
    type Story,
    type Category,
    type Comment,
} from '@/src/types';

export const mockUsers: User[] = [
    {
        id: '1',
        username: 'Laura',
        fullName: 'Laura Smith',
        avatar: 'https://i.pravatar.cc/150?img=1',
        bio: 'Content creator',
        verified: true,
        followersCount: 203,
        followingCount: 628,
        likesCount: 2654,
    },
    {
        id: '2',
        username: 'Aden',
        fullName: 'Aden Johnson',
        avatar: 'https://i.pravatar.cc/150?img=12',
        followersCount: 450,
        followingCount: 320,
        likesCount: 1200,
    },
    {
        id: '3',
        username: 'William',
        fullName: 'William Brown',
        avatar: 'https://i.pravatar.cc/150?img=13',
        followersCount: 890,
        followingCount: 542,
        likesCount: 5600,
    },
];

export const mockStories: Story[] = [
    {
        id: '1',
        user: mockUsers[0],
        thumbnailUrl: 'https://picsum.photos/200/300',
        isViewed: false,
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        user: mockUsers[1],
        thumbnailUrl: 'https://picsum.photos/200/301',
        isViewed: false,
        createdAt: new Date().toISOString(),
    },
    {
        id: '3',
        user: mockUsers[2],
        thumbnailUrl: 'https://picsum.photos/200/302',
        isViewed: true,
        createdAt: new Date().toISOString(),
    },
];

export const mockVideos: Video[] = [
    {
        id: '1',
        title: 'Lovely',
        description: 'Beautiful moment captured #pet #cat',
        thumbnailUrl: 'https://picsum.photos/400/600?random=1',
        videoUrl:
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: 45,
        viewsCount: 15400,
        likesCount: 1240,
        commentsCount: 234,
        sharesCount: 56,
        user: mockUsers[0],
        hashtags: ['#pet', '#cat'],
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        title: 'Sweet',
        description: 'Delicious treats 🍰',
        thumbnailUrl: 'https://picsum.photos/400/600?random=2',
        videoUrl:
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        duration: 30,
        viewsCount: 8900,
        likesCount: 890,
        commentsCount: 123,
        sharesCount: 34,
        user: mockUsers[1],
        createdAt: new Date().toISOString(),
    },
    {
        id: '3',
        title: 'Exploring',
        description: 'Adventure time 🏔️',
        thumbnailUrl: 'https://picsum.photos/400/600?random=3',
        videoUrl:
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        duration: 60,
        viewsCount: 12300,
        likesCount: 1567,
        commentsCount: 345,
        sharesCount: 78,
        user: mockUsers[2],
        isLive: true,
        createdAt: new Date().toISOString(),
    },
];

export const mockComments: Comment[] = [
    {
        id: '1',
        user: mockUsers[1],
        content: 'So cute, I wish my cat was like that 😍',
        likesCount: 45,
        isLiked: false,
        createdAt: new Date(Date.now() - 360000).toISOString(), // 6 mins ago
        replies: [
            {
                id: '1-1',
                user: mockUsers[0],
                content: 'Thank you! 🙏',
                likesCount: 5,
                isLiked: false,
                createdAt: new Date(Date.now() - 300000).toISOString(),
                parentId: '1',
            },
            {
                id: '1-2',
                user: mockUsers[2],
                content: 'You can train your cat too!',
                likesCount: 3,
                isLiked: true,
                createdAt: new Date(Date.now() - 240000).toISOString(),
                parentId: '1',
                replies: [
                    {
                        id: '1-2-1',
                        user: mockUsers[1],
                        content: 'Really? How? 🤔',
                        likesCount: 2,
                        isLiked: false,
                        createdAt: new Date(Date.now() - 180000).toISOString(),
                        parentId: '1-2',
                    },
                ],
            },
        ],
        repliesCount: 3,
    },
    {
        id: '2',
        user: mockUsers[2],
        content: 'Omg this is exactly like my cat! 😂',
        likesCount: 23,
        isLiked: true,
        createdAt: new Date(Date.now() - 1200000).toISOString(), // 20 mins ago
        replies: [
            {
                id: '2-1',
                user: mockUsers[0],
                content: 'Haha really? Show me! 😄',
                likesCount: 1,
                isLiked: false,
                createdAt: new Date(Date.now() - 1100000).toISOString(),
                parentId: '2',
            },
        ],
        repliesCount: 1,
    },
    {
        id: '3',
        user: mockUsers[0],
        content:
            'My cats also often wait for me to come home from work in front of the door here 🐱',
        likesCount: 12,
        isLiked: false,
        createdAt: new Date(Date.now() - 1500000).toISOString(), // 25 mins ago
    },
    {
        id: '4',
        user: mockUsers[1],
        content: 'Awwwww ❤️',
        likesCount: 8,
        isLiked: false,
        createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
    },
];
export const mockStreamingVideos: Video[] = [
    {
        id: '4',
        title: 'Lifestyle',
        description: 'Daily vlog',
        thumbnailUrl: 'https://picsum.photos/400/600?random=4',
        videoUrl: 'https://example.com/video4.mp4',
        duration: 120,
        viewsCount: 25600,
        likesCount: 2340,
        commentsCount: 567,
        sharesCount: 123,
        user: mockUsers[0],
        isLive: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: '5',
        title: 'Cooking',
        description: 'Easy recipes',
        thumbnailUrl: 'https://picsum.photos/400/600?random=5',
        videoUrl: 'https://example.com/video5.mp4',
        duration: 90,
        viewsCount: 18900,
        likesCount: 1890,
        commentsCount: 234,
        sharesCount: 89,
        user: mockUsers[1],
        isLive: true,
        createdAt: new Date().toISOString(),
    },
];

export const mockCategories: Category[] = [
    { id: 'sports', name: 'Sports', icon: '⚽' },
    { id: 'music', name: 'Music', icon: '�' },
    { id: 'gaming', name: 'Gaming', icon: '🎮' },
    { id: 'food', name: 'Food', icon: '🍕' },
    { id: 'travel', name: 'Travel', icon: '✈️' },
    { id: 'fitness', name: 'Fitness', icon: '💪' },
    { id: 'fashion', name: 'Fashion', icon: '�' },
    { id: 'beauty', name: 'Beauty', icon: '💄' },
    { id: 'comedy', name: 'Comedy', icon: '😂' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'pets', name: 'Pets', icon: '🐾' },
    { id: 'art', name: 'Art', icon: '🎨' },
    { id: 'tech', name: 'Tech', icon: '💻' },
    { id: 'lifestyle', name: 'Lifestyle', icon: '🏠' },
    { id: 'nature', name: 'Nature', icon: '🌿' },
    { id: 'dance', name: 'Dance', icon: '💃' },
];
