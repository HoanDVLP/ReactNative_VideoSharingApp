/**
 * Check current user stats in database
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import '../config';

async function checkUserStats() {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB\n');

        const users = await User.find().select(
            'username email followersCount followingCount likesCount',
        );

        console.log('📊 Current User Stats:\n');
        users.forEach((user) => {
            console.log(`👤 ${user.username} (${user.email})`);
            console.log(`   ID: ${user._id}`);
            console.log(`   Following: ${user.followingCount}`);
            console.log(`   Followers: ${user.followersCount}`);
            console.log(`   Likes: ${user.likesCount}\n`);
        });
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
    }
}

checkUserStats();
