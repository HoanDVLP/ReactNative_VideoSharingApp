/**
 * Type definitions for Mongoose populated documents
 */

import { Document } from 'mongoose';
import { IUser } from '../models/User';
import { IVideo } from '../models/Video';
import { IComment } from '../models/Comment';

// Extend Mongoose Document to support populated fields
declare module 'mongoose' {
    interface Document {
        user?: IUser;
        userId?: IUser;
        video?: IVideo;
        videoId?: IVideo;
        comment?: IComment;
        commentId?: IComment;
    }
}
