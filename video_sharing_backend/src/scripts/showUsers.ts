/**
 * Show all users info
 */

import mongoose from 'mongoose';
import { User } from '../models/User';
import '../config';

async function showAllUsers() {
    try {
        await mongoose.connect(
            process.env.MONGODB_URI || 'mongodb://localhost:27017/video_app',
        );
        console.log('✅ Connected to MongoDB\n');

        const users = await User.find().select('username email fullName');

        console.log('📋 All Users:\n');
        console.log('='.repeat(80));

        users.forEach((user, index) => {
            console.log(`\n${index + 1}. User ID: ${user._id}`);
            console.log(`   👤 Username: ${user.username}`);
            console.log(`   📧 Email: ${user.email}`);
            console.log(`   📝 Full Name: ${user.fullName}`);
            console.log(
                `   🔑 Password: (mặc định là "password123" cho tất cả test users)`,
            );
        });

        console.log('\n' + '='.repeat(80));
        console.log('\n💡 Để login, sử dụng:');
        console.log('   Email: [email từ list trên]');
        console.log('   Password: password123');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
    }
}

showAllUsers();
