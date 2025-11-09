/**
 * Seed Script - Add sample videos to database
 * Run: npm run seed
 */

import mongoose from 'mongoose';
import { Video } from '../models/Video';
import { User } from '../models/User';
import { config } from '../config';

const sampleVideos = [
    {
        title: 'Beautiful Sunset Timelapse',
        description:
            'Amazing sunset over the ocean 🌅 #nature #sunset #beautiful',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
        hashtags: ['nature', 'sunset', 'beautiful', 'timelapse'],
        duration: 596,
        views: 12500,
        likes: 1800,
        comments: 145,
        shares: 89,
    },
    {
        title: 'Cute Dog Playing',
        description:
            'My dog playing in the park! So adorable 🐶 #dog #cute #pets',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
        hashtags: ['dog', 'cute', 'pets', 'animals'],
        duration: 653,
        views: 45300,
        likes: 5600,
        comments: 423,
        shares: 234,
    },
    {
        title: 'Cooking Tutorial - Pasta',
        description:
            'Easy pasta recipe for beginners 🍝 #cooking #food #recipe',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
        hashtags: ['cooking', 'food', 'recipe', 'pasta'],
        duration: 15,
        views: 23400,
        likes: 2890,
        comments: 256,
        shares: 167,
    },
    {
        title: 'Travel Vlog - Tokyo',
        description: 'Exploring Tokyo streets 🗾 #travel #japan #tokyo #vlog',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
        hashtags: ['travel', 'japan', 'tokyo', 'vlog'],
        duration: 15,
        views: 67800,
        likes: 8900,
        comments: 567,
        shares: 445,
    },
    {
        title: 'Workout Routine',
        description: '10 min morning workout 💪 #fitness #workout #health',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
        hashtags: ['fitness', 'workout', 'health', 'exercise'],
        duration: 60,
        views: 34500,
        likes: 4200,
        comments: 312,
        shares: 198,
    },
    {
        title: 'Gaming Highlights',
        description:
            'Best gaming moments this week! 🎮 #gaming #highlights #funny',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
        hashtags: ['gaming', 'highlights', 'funny', 'esports'],
        duration: 15,
        views: 89200,
        likes: 12300,
        comments: 789,
        shares: 567,
    },
    {
        title: 'Dance Performance',
        description: 'New choreography 💃 #dance #performance #music',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerMeltdowns.jpg',
        hashtags: ['dance', 'performance', 'music', 'choreography'],
        duration: 15,
        views: 56700,
        likes: 7800,
        comments: 445,
        shares: 334,
    },
    {
        title: 'DIY Home Decor',
        description: 'Easy DIY room makeover 🏠 #diy #homedecor #crafts',
        videoUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        thumbnailUrl:
            'https://storage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg',
        hashtags: ['diy', 'homedecor', 'crafts', 'home'],
        duration: 888,
        views: 28900,
        likes: 3400,
        comments: 267,
        shares: 156,
    },
];

async function seedVideos() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(config.mongodb.uri);
        console.log('✅ Connected to MongoDB');

        // Find a user to assign videos to
        let user = await User.findOne();

        if (!user) {
            console.log('⚠️  No users found. Creating sample user...');
            user = await User.create({
                username: 'videomaster',
                email: 'video@example.com',
                password: 'password123', // Will be hashed by pre-save hook
                fullName: 'Video Master',
                bio: 'Content creator 🎬',
                verified: true,
            });
            console.log('✅ Sample user created:', user.username);
        }

        console.log('📹 Using user:', user.username);

        // Clear existing videos (optional)
        const existingCount = await Video.countDocuments();
        console.log(`📊 Existing videos: ${existingCount}`);

        if (existingCount > 0) {
            console.log('🗑️  Clearing existing videos...');
            await Video.deleteMany({});
            console.log('✅ Existing videos cleared');
        }

        // Create videos
        console.log('📹 Creating sample videos...');
        const videos = [];

        for (const videoData of sampleVideos) {
            const video = await Video.create({
                ...videoData,
                userId: user._id,
                caption: videoData.description,
                viewsCount: videoData.views,
                likesCount: videoData.likes,
                commentsCount: videoData.comments,
                sharesCount: videoData.shares,
            });
            videos.push(video);
            console.log(`✅ Created video: ${video.title}`);
        }

        console.log('\n🎉 Successfully seeded database!');
        console.log(`📹 Created ${videos.length} videos`);
        console.log(`👤 Assigned to user: ${user.username}\n`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run the seed function
seedVideos();
