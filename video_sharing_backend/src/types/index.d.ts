/**
 * Custom type declarations
 */

import { Types } from 'mongoose';

declare module 'mongoose' {
    interface Document {
        _id: Types.ObjectId;
    }
}

declare module 'jsonwebtoken' {
    interface SignOptions {
        expiresIn?: string | number;
    }
}
