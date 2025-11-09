/**
 * Main Server Entry Point
 */

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import { config } from './config';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import videoRoutes from './routes/videos';
import commentRoutes from './routes/comments';
import searchRoutes from './routes/search';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(compression());
app.use(morgan(config.env === 'development' ? 'dev' : 'combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images/videos)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.get('/api', (_req, res) => {
    res.json({
        message: 'Video Sharing API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            videos: '/api/videos',
            comments: '/api/comments',
            search: '/api/search',
        },
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/search', searchRoutes);

// Error handling
app.use(
    (
        err: any,
        _req: express.Request,
        res: express.Response,
        _next: express.NextFunction,
    ) => {
        console.error('Error:', err);
        res.status(err.status || 500).json({
            success: false,
            error: err.message || 'Internal Server Error',
        });
    },
);

// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
    });
});

// Database connection
console.log('🔄 Connecting to MongoDB...');
mongoose
    .connect(config.mongodb.uri)
    .then(() => {
        console.log('✅ MongoDB connected successfully');
        console.log('🔄 Starting Express server...');

        // Start server
        try {
            const server = app.listen(config.port, '0.0.0.0', () => {
                console.log(`🚀 Server running on port ${config.port}`);
                console.log(`📝 Environment: ${config.env}`);
                console.log(`🌐 Frontend URL: ${config.frontendUrl}`);
                console.log(`✅ Server is ready to accept connections`);
            });

            server.on('listening', () => {
                console.log('✅ Server listening event fired');
            });

            server.on('error', (error: any) => {
                console.error('❌ Server error:', error);
                if (error.code === 'EADDRINUSE') {
                    console.error(`Port ${config.port} is already in use`);
                }
                process.exit(1);
            });
        } catch (error) {
            console.error('❌ Error starting server:', error);
            process.exit(1);
        }
    })
    .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    });

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    mongoose.connection.close();
    process.exit(0);
});

process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

export default app;
