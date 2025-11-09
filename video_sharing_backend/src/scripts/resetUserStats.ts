/**
 * Reset user stats and recalculate based on real data
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Follow } from '../models/Follow';
import { Like } from '../models/Like';
import { Video } from '../models/Video';
import '../config';

async function resetAndRecalculateUserStats() {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB\n');

        console.log('🔄 Step 1: Resetting all user stats to 0...\n');

        // Reset all user stats to 0
        await User.updateMany(
            {},
            {
                $set: {
                    followersCount: 0,
                    followingCount: 0,
                    likesCount: 0,
                },
            },
        );

        console.log('✅ All user stats reset to 0\n');

        console.log('🔄 Step 2: Recalculating followers/following counts...\n');

        // Recalculate followers count for each user
        const users = await User.find();

        for (const user of users) {
            // Count followers
            const followersCount = await Follow.countDocuments({
                following: user._id,
            });

            // Count following
            const followingCount = await Follow.countDocuments({
                follower: user._id,
            });

            await User.findByIdAndUpdate(user._id, {
                followersCount,
                followingCount,
            });

            console.log(
                `📊 ${user.username}: ${followersCount} followers, ${followingCount} following`,
            );
        }

        console.log('\n🔄 Step 3: Recalculating likes for video owners...\n');

        // For each user, count how many likes their videos have received
        for (const user of users) {
            // Get all videos by this user
            const userVideos = await Video.find({ userId: user._id });

            if (userVideos.length === 0) {
                console.log(`📹 ${user.username}: No videos`);
                continue;
            }

            // Count total likes on all their videos
            const videoIds = userVideos.map((v) => v._id);
            const totalLikes = await Like.countDocuments({
                videoId: { $in: videoIds },
            });

            // Update user's likesCount
            await User.findByIdAndUpdate(user._id, {
                likesCount: totalLikes,
            });

            console.log(
                `❤️  ${user.username}: ${userVideos.length} videos, ${totalLikes} total likes`,
            );
        }

        console.log('\n' + '='.repeat(80));
        console.log('\n📋 Final Stats:\n');

        const updatedUsers = await User.find().select(
            'username followersCount followingCount likesCount',
        );
        updatedUsers.forEach((user) => {
            console.log(`👤 ${user.username}`);
            console.log(`   Followers: ${user.followersCount}`);
            console.log(`   Following: ${user.followingCount}`);
            console.log(`   Likes: ${user.likesCount}\n`);
        });

        console.log('✨ Done! All stats recalculated based on real data.');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

resetAndRecalculateUserStats();
