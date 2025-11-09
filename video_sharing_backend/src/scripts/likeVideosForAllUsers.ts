/**
 * Test Script: Like Videos for All Users
 * Tạo liked videos cho tất cả users
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import '../config';

async function likeVideosForAllUsers() {
    try {
        // Connect to MongoDB
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB');

        // Get all users
        const users = await User.find();
        console.log(`👥 Found ${users.length} users`);

        // Get first 5 videos
        const videos = await Video.find().limit(5);
        console.log(`📹 Found ${videos.length} videos\n`);

        if (videos.length === 0) {
            console.log('❌ No videos found');
            return;
        }

        // Like videos for each user
        for (const user of users) {
            console.log(`\n👤 Processing user: ${user.username} (${user._id})`);

            let likedCount = 0;

            for (const video of videos) {
                // Check if already liked
                const existingLike = await Like.findOne({
                    userId: user._id,
                    videoId: video._id,
                });

                if (existingLike) {
                    continue;
                }

                // Create like
                await Like.create({
                    userId: user._id,
                    videoId: video._id,
                });

                likedCount++;
            }

            if (likedCount > 0) {
                console.log(`✅ Liked ${likedCount} new videos`);
            } else {
                console.log(`⏭️  Already liked all videos`);
            }

            // Show total
            const totalLikes = await Like.countDocuments({ userId: user._id });
            console.log(`📊 Total likes: ${totalLikes}`);
        }

        console.log('\n✨ Done! All users now have liked videos.');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

// Run script
likeVideosForAllUsers();
