/**
 * Clean Invalid Videos
 * Xóa tất cả videos có local file URIs
 */

import mongoose from 'mongoose';
import { Video } from '../models/Video';

const MONGO_URI =
    process.env.MONGO_URI || 'mongodb://localhost:27017/video-sharing-app';

async function cleanInvalidVideos() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Tìm và xóa videos có local file URIs
        const result = await Video.deleteMany({
            $or: [
                { videoUrl: { $regex: '^file://' } },
                { thumbnailUrl: { $regex: '^file://' } },
                { videoUrl: { $regex: 'ImagePicker' } },
                { thumbnailUrl: { $regex: 'ImagePicker' } },
            ],
        });

        console.log(`✅ Deleted ${result.deletedCount} invalid videos`);

        // Show remaining videos
        const remaining = await Video.countDocuments();
        console.log(`📹 Remaining videos: ${remaining}`);

        const videos = await Video.find()
            .select('title videoUrl duration')
            .limit(10);
        console.log('\n📋 Sample remaining videos:');
        videos.forEach((v) => {
            console.log(`  - ${v.title} (duration: ${v.duration})`);
            console.log(`    URL: ${v.videoUrl.substring(0, 60)}...`);
        });
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected from MongoDB');
        process.exit(0);
    }
}

cleanInvalidVideos();
