/**
 * Video Model
 */

import mongoose, { Schema } from 'mongoose';

export interface IVideo {
    userId: mongoose.Types.ObjectId;
    title: string;
    caption?: string;
    videoUrl: string;
    thumbnailUrl: string;
    duration: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    hashtags: string[];
    music?: {
        title: string;
        artist: string;
        url: string;
    };
    createdAt: Date;
    updatedAt: Date;
}

const videoSchema = new Schema<IVideo>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        caption: {
            type: String,
            trim: true,
        },
        videoUrl: {
            type: String,
            required: true,
        },
        thumbnailUrl: {
            type: String,
            required: true,
        },
        duration: {
            type: Number,
            required: true,
        },
        viewsCount: {
            type: Number,
            default: 0,
        },
        likesCount: {
            type: Number,
            default: 0,
        },
        commentsCount: {
            type: Number,
            default: 0,
        },
        sharesCount: {
            type: Number,
            default: 0,
        },
        hashtags: {
            type: [String],
            default: [],
        },
        music: {
            title: String,
            artist: String,
            url: String,
        },
    },
    {
        timestamps: true,
    },
);

// Indexes
videoSchema.index({ userId: 1 });
videoSchema.index({ createdAt: -1 });
videoSchema.index({ hashtags: 1 });

export const Video = mongoose.model<IVideo>('Video', videoSchema);
