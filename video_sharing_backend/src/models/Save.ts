/**
 * Save Model
 * User saves/bookmarks videos
 */

import mongoose, { Schema } from 'mongoose';

export interface ISave {
    userId: mongoose.Types.ObjectId;
    videoId: mongoose.Types.ObjectId;
    createdAt: Date;
}

const saveSchema = new Schema<ISave>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        videoId: {
            type: Schema.Types.ObjectId,
            ref: 'Video',
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

// Compound index để prevent duplicate saves
saveSchema.index({ userId: 1, videoId: 1 }, { unique: true });

export const Save = mongoose.model<ISave>('Save', saveSchema);
