/**
 * Reset Video Stats Script
 * Reset likes, comments, shares count về 0 cho tất cả videos
 */

import mongoose from 'mongoose';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import { Save } from '../models/Save';

const MONGODB_URI = 'mongodb://localhost:27017/video_sharing_app';

async function resetVideoStats() {
    try {
        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Reset all video stats
        const result = await Video.updateMany(
            {},
            {
                $set: {
                    likesCount: 0,
                    commentsCount: 0,
                    sharesCount: 0,
                    viewsCount: 0,
                },
            },
        );

        console.log(`✅ Updated ${result.modifiedCount} videos`);

        // Delete all likes
        const deletedLikes = await Like.deleteMany({});
        console.log(`✅ Deleted ${deletedLikes.deletedCount} likes`);

        // Delete all saves
        const deletedSaves = await Save.deleteMany({});
        console.log(`✅ Deleted ${deletedSaves.deletedCount} saves`);

        console.log('✅ Reset completed!');

        // Show updated videos
        const videos = await Video.find().select(
            'title likesCount commentsCount sharesCount viewsCount',
        );
        console.log('\nVideos after reset:');
        videos.forEach((video) => {
            console.log(
                `- ${video.title}: ${video.likesCount} likes, ${video.commentsCount} comments, ${video.sharesCount} shares`,
            );
        });

        await mongoose.disconnect();
        console.log('\n✅ Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

// Run script
resetVideoStats();
