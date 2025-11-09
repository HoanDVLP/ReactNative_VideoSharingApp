/**
 * Update users: change passwords to 111111 and update emails
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import { hashPassword } from '../utils/password';
import '../config';

async function updateUsers() {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB\n');

        // Get all users
        const users = await User.find().sort({ createdAt: 1 });
        console.log(`👥 Found ${users.length} users\n`);

        // Hash new password
        const newPassword = '111111';
        const hashedPassword = await hashPassword(newPassword);

        // Email mappings
        const emailMappings = [
            'user1@gmail.com',
            'user2@gmail.com',
            'user3@gmail.com',
            'user4@gmail.com',
            'doankhoe0809@gmail.com',
        ];

        console.log('🔄 Updating users...\n');

        for (let i = 0; i < users.length; i++) {
            const user = users[i];
            const newEmail = emailMappings[i] || `user${i + 1}@gmail.com`;

            await User.findByIdAndUpdate(user._id, {
                email: newEmail,
                password: hashedPassword,
            });

            console.log(`✅ Updated: ${user.username}`);
            console.log(`   Old email: ${user.email}`);
            console.log(`   New email: ${newEmail}`);
            console.log(`   Password: ${newPassword}\n`);
        }

        console.log('='.repeat(80));
        console.log('\n📋 Summary - All Users Login Info:\n');

        const updatedUsers = await User.find().select('username email');
        updatedUsers.forEach((user, index) => {
            console.log(`${index + 1}. ${user.username}`);
            console.log(`   📧 Email: ${user.email}`);
            console.log(`   🔑 Password: ${newPassword}\n`);
        });

        console.log('✨ All users updated successfully!');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

updateUsers();
