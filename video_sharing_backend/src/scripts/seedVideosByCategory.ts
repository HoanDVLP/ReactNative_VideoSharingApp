/**
 * Seed Videos by Category
 * Add videos with hashtags for each category
 */

import mongoose from 'mongoose';
import { Video } from '../models/Video';
import { User } from '../models/User';
import { config } from '../config';

const videosByCategory = [
    // SPORTS ⚽
    {
        title: 'Epic Basketball Dunk',
        description: 'Amazing basketball highlights! 🏀 #sports #basketball',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        hashtags: ['sports', 'basketball', 'dunk', 'highlights'],
        duration: 596,
    },
    {
        title: 'Soccer Skills Training',
        description: 'Learn amazing soccer tricks ⚽ #sports #soccer #football',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        hashtags: ['sports', 'soccer', 'football', 'training'],
        duration: 653,
    },

    // MUSIC 🎵
    {
        title: 'Guitar Solo Performance',
        description: 'Epic guitar solo 🎸 #music #guitar #rock',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        hashtags: ['music', 'guitar', 'rock', 'solo'],
        duration: 15,
    },
    {
        title: 'Piano Cover - Popular Song',
        description: 'Beautiful piano cover 🎹 #music #piano #cover',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        hashtags: ['music', 'piano', 'cover', 'classical'],
        duration: 15,
    },

    // GAMING 🎮
    {
        title: 'Epic Gaming Moments',
        description: 'Best gaming highlights of the week 🎮 #gaming #gameplay',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        hashtags: ['gaming', 'gameplay', 'highlights', 'esports'],
        duration: 60,
    },
    {
        title: 'Gaming Tips & Tricks',
        description: 'Pro gaming strategies 🎯 #gaming #tips #progamer',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        hashtags: ['gaming', 'tips', 'tutorial', 'progamer'],
        duration: 15,
    },

    // FOOD 🍕
    {
        title: 'Easy Pasta Recipe',
        description: 'Quick and delicious pasta 🍝 #food #cooking #recipe',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerMeltdowns.jpg',
        hashtags: ['food', 'cooking', 'recipe', 'pasta'],
        duration: 15,
    },
    {
        title: 'Dessert Tutorial',
        description: 'Make this amazing dessert 🍰 #food #dessert #baking',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg',
        hashtags: ['food', 'dessert', 'baking', 'sweet'],
        duration: 888,
    },

    // TRAVEL ✈️
    {
        title: 'Tokyo Travel Guide',
        description: 'Exploring beautiful Tokyo 🗾 #travel #japan #tokyo',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg',
        hashtags: ['travel', 'japan', 'tokyo', 'asia'],
        duration: 595,
    },
    {
        title: 'Beach Paradise',
        description: 'Amazing beach destinations 🏖️ #travel #beach #paradise',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg',
        hashtags: ['travel', 'beach', 'vacation', 'paradise'],
        duration: 734,
    },

    // FITNESS 💪
    {
        title: '10 Min Morning Workout',
        description: 'Start your day right 💪 #fitness #workout #morning',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg',
        hashtags: ['fitness', 'workout', 'exercise', 'morning'],
        duration: 1292,
    },
    {
        title: 'Yoga for Beginners',
        description: 'Relaxing yoga session 🧘 #fitness #yoga #wellness',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/WeAreGoingOnBullrun.jpg',
        hashtags: ['fitness', 'yoga', 'wellness', 'meditation'],
        duration: 2915,
    },

    // FASHION 👗
    {
        title: 'Spring Fashion Trends 2025',
        description: 'Latest fashion trends 👗 #fashion #style #trends',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/WhatCarCanYouGetForAGrand.jpg',
        hashtags: ['fashion', 'style', 'trends', 'clothing'],
        duration: 3387,
    },
    {
        title: 'Outfit Ideas',
        description:
            'Style inspiration for everyday 👔 #fashion #outfit #style',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        hashtags: ['fashion', 'outfit', 'style', 'ootd'],
        duration: 596,
    },

    // BEAUTY 💄
    {
        title: 'Makeup Tutorial',
        description: 'Easy everyday makeup 💄 #beauty #makeup #tutorial',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        hashtags: ['beauty', 'makeup', 'tutorial', 'cosmetics'],
        duration: 653,
    },
    {
        title: 'Skincare Routine',
        description: 'My daily skincare routine 🧴 #beauty #skincare #routine',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        hashtags: ['beauty', 'skincare', 'routine', 'selfcare'],
        duration: 15,
    },

    // COMEDY 😂
    {
        title: 'Funny Pranks Compilation',
        description: 'Hilarious pranks 😂 #comedy #funny #pranks',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        hashtags: ['comedy', 'funny', 'pranks', 'humor'],
        duration: 15,
    },
    {
        title: 'Stand-up Comedy',
        description: 'Best jokes of the week 🎤 #comedy #standup #jokes',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        hashtags: ['comedy', 'standup', 'jokes', 'humor'],
        duration: 60,
    },

    // EDUCATION 📚
    {
        title: 'Learn Programming',
        description:
            'Programming for beginners 💻 #education #programming #coding',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        hashtags: ['education', 'programming', 'coding', 'tutorial'],
        duration: 15,
    },
    {
        title: 'Science Explained',
        description: 'Cool science facts 🔬 #education #science #learning',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerMeltdowns.jpg',
        hashtags: ['education', 'science', 'learning', 'facts'],
        duration: 15,
    },

    // PETS 🐾
    {
        title: 'Cute Dogs Playing',
        description: 'Adorable dog moments 🐶 #pets #dogs #cute',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg',
        hashtags: ['pets', 'dogs', 'cute', 'animals'],
        duration: 888,
    },
    {
        title: 'Cat Compilation',
        description: 'Funny cat videos 🐱 #pets #cats #funny',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg',
        hashtags: ['pets', 'cats', 'funny', 'animals'],
        duration: 595,
    },

    // ART 🎨
    {
        title: 'Digital Art Tutorial',
        description: 'Create amazing digital art 🎨 #art #digital #tutorial',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg',
        hashtags: ['art', 'digital', 'tutorial', 'drawing'],
        duration: 734,
    },
    {
        title: 'Painting Timelapse',
        description:
            'Watch this painting come to life 🖌️ #art #painting #timelapse',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg',
        hashtags: ['art', 'painting', 'timelapse', 'creative'],
        duration: 1292,
    },

    // TECH 💻
    {
        title: 'Latest Tech Review',
        description: 'New gadget unboxing 📱 #tech #gadgets #review',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/WeAreGoingOnBullrun.jpg',
        hashtags: ['tech', 'gadgets', 'review', 'technology'],
        duration: 2915,
    },
    {
        title: 'Tech Tips & Tricks',
        description: 'Useful tech tips 💡 #tech #tips #tutorial',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/WhatCarCanYouGetForAGrand.jpg',
        hashtags: ['tech', 'tips', 'tutorial', 'technology'],
        duration: 3387,
    },

    // LIFESTYLE 🏠
    {
        title: 'Home Decor Ideas',
        description: 'Transform your space 🏠 #lifestyle #homedecor #diy',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        hashtags: ['lifestyle', 'homedecor', 'diy', 'home'],
        duration: 596,
    },
    {
        title: 'Morning Routine',
        description:
            'My productive morning routine ☀️ #lifestyle #routine #morning',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        hashtags: ['lifestyle', 'routine', 'morning', 'productivity'],
        duration: 653,
    },

    // NATURE 🌿
    {
        title: 'Beautiful Nature Scenes',
        description: 'Peaceful nature views 🌲 #nature #peaceful #scenery',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        hashtags: ['nature', 'peaceful', 'scenery', 'forest'],
        duration: 15,
    },
    {
        title: 'Wildlife Documentary',
        description: 'Amazing wildlife 🦁 #nature #wildlife #animals',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        hashtags: ['nature', 'wildlife', 'animals', 'documentary'],
        duration: 15,
    },

    // DANCE 💃
    {
        title: 'Hip Hop Dance Tutorial',
        description: 'Learn this dance move 💃 #dance #hiphop #tutorial',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        hashtags: ['dance', 'hiphop', 'tutorial', 'choreography'],
        duration: 60,
    },
    {
        title: 'Dance Performance',
        description: 'Amazing dance performance 🕺 #dance #performance #talent',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        hashtags: ['dance', 'performance', 'talent', 'choreography'],
        duration: 15,
    },
];

async function seedVideosByCategory() {
    try {
        // Connect to MongoDB
        await mongoose.connect(config.mongodb.uri);
        console.log('✅ Connected to MongoDB');

        // Get a user to assign videos to
        const user = await User.findOne();
        if (!user) {
            console.error('❌ No users found. Please run seed users first.');
            process.exit(1);
        }
        console.log(`📝 Using user: ${user.username}`);

        // Clear existing videos
        await Video.deleteMany({});
        console.log('🗑️  Cleared existing videos');

        // Insert new videos
        const videosToInsert = videosByCategory.map((video) => ({
            ...video,
            userId: user._id,
            viewsCount: Math.floor(Math.random() * 10000) + 100,
            likesCount: Math.floor(Math.random() * 1000) + 50,
            commentsCount: Math.floor(Math.random() * 200) + 10,
            sharesCount: Math.floor(Math.random() * 100) + 5,
        }));

        const insertedVideos = await Video.insertMany(videosToInsert);
        console.log(`✅ Added ${insertedVideos.length} videos with categories`);

        // Display summary by category
        const categories = [
            ...new Set(videosByCategory.flatMap((v) => v.hashtags)),
        ];
        console.log('\n📊 Videos by category:');
        for (const category of categories) {
            const count = videosByCategory.filter((v) =>
                v.hashtags.includes(category),
            ).length;
            if (count > 0) {
                console.log(`   ${category}: ${count} videos`);
            }
        }

        console.log('\n✨ Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
}

// Run seed
seedVideosByCategory();
