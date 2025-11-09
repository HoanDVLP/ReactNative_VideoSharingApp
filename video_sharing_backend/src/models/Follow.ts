/**
 * Follow Model
 * Relationship giữa users (followers/following)
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IFollow extends Document {
    followerId: mongoose.Types.ObjectId; // User đang follow
    followingId: mongoose.Types.ObjectId; // User được follow
    createdAt: Date;
}

const followSchema = new Schema<IFollow>(
    {
        followerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        followingId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

// Compound index để prevent duplicate follows
followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

export const Follow = mongoose.model<IFollow>('Follow', followSchema);
