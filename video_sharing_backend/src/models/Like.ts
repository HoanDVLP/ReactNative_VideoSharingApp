/**
 * Like Model
 * User likes cho videos
 */

import mongoose, { Schema } from 'mongoose';

export interface ILike {
    userId: mongoose.Types.ObjectId;
    videoId: mongoose.Types.ObjectId;
    createdAt: Date;
}

const likeSchema = new Schema<ILike>(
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

// Compound index để prevent duplicate likes
likeSchema.index({ userId: 1, videoId: 1 }, { unique: true });

export const Like = mongoose.model<ILike>('Like', likeSchema);
