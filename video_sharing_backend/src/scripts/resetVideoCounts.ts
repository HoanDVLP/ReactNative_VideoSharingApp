/**
 * Script to reset all video counts (views, likes, comments, shares) to 0
 * and delete all likes, comments, and saves
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Video } from '../models/Video';
import { Like } from '../models/Like';
import { Comment } from '../models/Comment';
import { Save } from '../models/Save';

dotenv.config();

const MONGODB_URI =
    process.env.MONGODB_URI || 'mongodb://localhost:27017/video_sharing';

async function resetVideoCounts() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Delete all likes
        console.log('🗑️  Deleting all likes...');
        const deletedLikes = await Like.deleteMany({});
        console.log(`✅ Deleted ${deletedLikes.deletedCount} likes`);

        // Delete all comments
        console.log('🗑️  Deleting all comments...');
        const deletedComments = await Comment.deleteMany({});
        console.log(`✅ Deleted ${deletedComments.deletedCount} comments`);

        // Delete all saves
        console.log('🗑️  Deleting all saves...');
        const deletedSaves = await Save.deleteMany({});
        console.log(`✅ Deleted ${deletedSaves.deletedCount} saves`);

        // Reset all video counts to 0
        console.log('🔄 Resetting all video counts to 0...');
        const updatedVideos = await Video.updateMany(
            {},
            {
                $set: {
                    viewsCount: 0,
                    likesCount: 0,
                    commentsCount: 0,
                    sharesCount: 0,
                },
            },
        );
        console.log(
            `✅ Reset counts for ${updatedVideos.modifiedCount} videos`,
        );

        console.log(
            '\n✨ Successfully reset all video counts and deleted all interactions!',
        );
        console.log('📊 Summary:');
        console.log(`   - Likes deleted: ${deletedLikes.deletedCount}`);
        console.log(`   - Comments deleted: ${deletedComments.deletedCount}`);
        console.log(`   - Saves deleted: ${deletedSaves.deletedCount}`);
        console.log(`   - Videos updated: ${updatedVideos.modifiedCount}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

resetVideoCounts();
