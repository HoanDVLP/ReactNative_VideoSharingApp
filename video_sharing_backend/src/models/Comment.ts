/**
 * Comment Model
 */

import mongoose, { Schema } from 'mongoose';

export interface IComment {
    videoId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    text: string;
    parentId?: mongoose.Types.ObjectId;
    likesCount: number;
    repliesCount: number;
    createdAt: Date;
    updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
    {
        videoId: {
            type: Schema.Types.ObjectId,
            ref: 'Video',
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
            required: true,
            trim: true,
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Comment',
            default: null,
        },
        likesCount: {
            type: Number,
            default: 0,
        },
        repliesCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    },
);

// Indexes
commentSchema.index({ videoId: 1, createdAt: -1 });
commentSchema.index({ parentId: 1 });
commentSchema.index({ userId: 1 });

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
