/**
 * Example: Profile Screen Usage
 * Ví dụ cách sử dụng ProfileScreen với backend API
 */

import React from 'react';
import { ProfileScreen } from '@/src/screens/ProfileScreen';

/**
 * CÁCH SỬ DỤNG:
 *
 * 1. Setup Backend API:
 *    - Update BASE_URL trong src/config/api.ts
 *    - Backend cần implement các endpoints:
 *      GET /api/users/:id - Lấy profile
 *      POST /api/users/:id/follow - Follow user
 *      DELETE /api/users/:id/unfollow - Unfollow user
 *      GET /api/users/:id/videos - Lấy videos của user
 *      GET /api/users/:id/liked-videos - Lấy liked videos
 *      GET /api/users/:id/saved-videos - Lấy saved videos
 *
 * 2. Set Authentication Token:
 *    ```typescript
 *    import { apiClient } from '@/src/services';
 *
 *    // After user login
 *    const token = 'your-jwt-token';
 *    apiClient.setToken(token);
 *    ```
 *
 * 3. Sử dụng ProfileScreen:
 */

export const ProfileExample = () => {
    // ID của user cần xem profile
    const userId = '123';

    // ID của user đang login (để check own profile)
    const currentUserId = '123';

    return <ProfileScreen userId={userId} currentUserId={currentUserId} />;
};

/**
 * BACKEND API RESPONSE FORMAT:
 *
 * GET /api/users/:id
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "user": {
 *       "id": "123",
 *       "username": "johndoe",
 *       "fullName": "John Doe",
 *       "avatar": "https://...",
 *       "bio": "This is my bio",
 *       "website": "https://example.com",
 *       "followersCount": 1000,
 *       "followingCount": 500,
 *       "likesCount": 5000
 *     },
 *     "isFollowing": false
 *   }
 * }
 *
 * GET /api/users/:id/videos?page=1&limit=20
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "videos": [...],
 *     "total": 50,
 *     "page": 1,
 *     "limit": 20
 *   }
 * }
 *
 * POST /api/users/:id/follow
 * Response:
 * {
 *   "success": true,
 *   "message": "Followed successfully"
 * }
 */

/**
 * FEATURES IMPLEMENTED:
 * ✅ Fetch user profile từ backend API
 * ✅ Display user info (avatar, name, username, bio, website)
 * ✅ Display stats (followers, following, likes)
 * ✅ Follow/Unfollow với API call
 * ✅ Tabs: Videos, Liked, Saved
 * ✅ Videos grid với thumbnail
 * ✅ Pull to refresh
 * ✅ Loading states
 * ✅ Error handling
 * ✅ Empty states
 * ✅ Check own profile vs other's profile
 * ✅ Edit Profile button (own profile)
 * ✅ Message button (other's profile)
 */

/**
 * TODO: Integration với backend
 * 1. Update BASE_URL trong src/config/api.ts
 * 2. Setup authentication flow (login/register)
 * 3. Store token sau khi login
 * 4. Call apiClient.setToken(token)
 * 5. Navigate to ProfileScreen với userId
 */
