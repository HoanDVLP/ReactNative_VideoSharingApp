/**
 * Test Script: Like Video
 * Tạo test data cho liked videos
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import '../config';

async function testLikeVideo() {
    try {
        // Connect to MongoDB
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB');

        // Get first user and first 3 videos
        const user = await User.findOne();
        if (!user) {
            console.log('❌ No user found');
            return;
        }

        const videos = await Video.find().limit(3);
        if (videos.length === 0) {
            console.log('❌ No videos found');
            return;
        }

        console.log(`👤 User: ${user.username} (${user._id})`);
        console.log(`📹 Found ${videos.length} videos to like`);

        // Like each video
        for (const video of videos) {
            // Check if already liked
            const existingLike = await Like.findOne({
                userId: user._id,
                videoId: video._id,
            });

            if (existingLike) {
                console.log(`⏭️  Already liked: ${video.title}`);
                continue;
            }

            // Create like
            await Like.create({
                userId: user._id,
                videoId: video._id,
            });

            // Update counts
            await Video.findByIdAndUpdate(video._id, {
                $inc: { likesCount: 1 },
            });

            console.log(`✅ Liked: ${video.title}`);
        }

        // Show total likes
        const totalLikes = await Like.countDocuments({ userId: user._id });
        console.log(
            `\n✨ Total videos liked by ${user.username}: ${totalLikes}`,
        );

        // List all liked videos
        const likedVideos = await Like.find({ userId: user._id })
            .populate('videoId')
            .sort({ createdAt: -1 });

        console.log('\n📋 Liked Videos:');
        likedVideos.forEach((like: any, index) => {
            if (like.videoId) {
                console.log(
                    `${index + 1}. ${like.videoId.title} (${
                        like.videoId.likesCount
                    } likes)`,
                );
            }
        });
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

// Run script
testLikeVideo();
