/**
 * Environment Configuration
 */

import dotenv from 'dotenv';

dotenv.config();

export const config = {
    // Server
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:8081',

    // Database
    mongodb: {
        uri:
            process.env.MONGODB_URI ||
            'mongodb://localhost:27017/video_sharing_app',
    },

    // JWT
    jwt: {
        secret: process.env.JWT_SECRET || 'your_secret_key',
        expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
        refreshExpiresIn: 30 * 24 * 60 * 60, // 30 days in seconds
    },

    // AWS S3
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        region: process.env.AWS_REGION || 'us-east-1',
        s3Bucket: process.env.AWS_S3_BUCKET || '',
    },

    // Cloudinary (alternative)
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
        apiKey: process.env.CLOUDINARY_API_KEY || '',
        apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },

    // Redis
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
    },

    // Upload limits
    upload: {
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '100000000', 10), // 100MB
        maxVideoDuration: parseInt(process.env.MAX_VIDEO_DURATION || '180', 10), // 3 minutes
    },
};
