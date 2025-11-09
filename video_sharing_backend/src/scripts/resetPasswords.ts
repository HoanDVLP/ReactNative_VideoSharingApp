/**
 * Reset password for all users to "password123"
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import { hashPassword } from '../utils/password';
import '../config';

async function resetPasswords() {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB\n');

        const users = await User.find();
        console.log(`👥 Found ${users.length} users\n`);

        const newPassword = 'password123';
        const hashedPassword = await hashPassword(newPassword);

        for (const user of users) {
            await User.findByIdAndUpdate(user._id, {
                password: hashedPassword,
            });
            console.log(
                `✅ Reset password for: ${user.username} (${user.email})`,
            );
        }

        console.log('\n✨ All passwords reset to: password123');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

resetPasswords();
