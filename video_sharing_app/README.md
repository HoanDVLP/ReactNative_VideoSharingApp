# Video Sharing App 📹

A TikTok-like video sharing application built with Expo, React Native, and TypeScript.

## ✨ Features

### ✅ Implemented

-   **Video Feed**: Vertical swipe video feed (TikTok-style) với fullscreen player
-   **Video Player**: Play/pause, mute/unmute, like, comment, share controls
-   **Comments System**: Bottom sheet modal với comment list, like comments, reply count
-   **Home Feed**: Stories, Trending videos, Browse topics, Streaming section
-   **Explore**: Search bar với 4 tabs (Videos, Users, Hashtags, Sounds)
-   **Profile**: User info, stats, video grid với 3 tabs
-   **Design System**: Complete với colors, typography, spacing, shadows
-   **Base Components**: Button, Input, Avatar, Badge
-   **Video Components**: VideoCard, StoryCircle, VideoPlayer, CommentsBottomSheet

### 🚧 In Progress

-   Video playback testing
-   Comments modal interactions

### 📋 Planned

-   Search & Filter functionality
-   Upload & Camera with filters
-   User interactions (follow/unfollow, edit profile)
-   Social sharing
-   Backend API integration
-   Authentication (login/register)
-   State management (Redux/Zustand)
-   Live streaming
-   Push notifications

## 🚀 Get Started

### Prerequisites

-   Node.js 18+
-   npm or yarn
-   Expo CLI

### Installation

1. Install dependencies

    ```bash
    npm install
    ```

2. Start the development server

    ```bash
    npm start
    ```

3. Run on platform

    - Press `w` for web
    - Press `i` for iOS simulator
    - Press `a` for Android emulator
    - Scan QR code with Expo Go app on your phone

## 📁 Project Structure

```
video_sharing_app/
├── app/                          # Expo Router screens
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── index.tsx            # Home Feed
│   │   ├── explore.tsx          # Search/Explore
│   │   ├── video-feed.tsx       # Video Feed (TikTok-style)
│   │   ├── upload.tsx           # Upload (placeholder)
│   │   ├── notifications.tsx    # Notifications (placeholder)
│   │   └── profile.tsx          # User Profile
│   └── _layout.tsx              # Root layout
├── src/
│   ├── types/                   # TypeScript type definitions
│   │   ├── user.types.ts
│   │   ├── video.types.ts
│   │   └── index.ts
│   ├── constants/               # App constants
│   │   ├── theme.ts            # Design system
│   │   └── index.ts            # App config
│   ├── components/              # Reusable components
│   │   ├── common/             # Base components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Avatar.tsx
│   │   │   └── Badge.tsx
│   │   └── video/              # Video components
│   │       ├── VideoCard.tsx
│   │       ├── StoryCircle.tsx
│   │       ├── VideoPlayer.tsx
│   │       └── CommentsBottomSheet.tsx
│   └── utils/                   # Utility functions
│       └── mockData.ts         # Mock data for development
├── assets/                      # Static assets
├── package.json
└── tsconfig.json
```

## 🎨 Design System

### Colors

-   Primary: `#FF2D55` (Pink)
-   Secondary: `#007AFF` (Blue)
-   Success: `#34C759`
-   Error: `#FF3B30`
-   Warning: `#FF9500`

### Typography

-   Sizes: xs (12px) → 4xl (36px)
-   Weights: Regular (400) → Bold (700)

### Spacing

-   System: xs (4px) → 5xl (64px)

## 🛠 Tech Stack

### Core

-   **Expo SDK**: ~54.0.22
-   **React Native**: 0.81.5
-   **React**: 19.1.0
-   **TypeScript**: 5.9.2

### Navigation

-   **expo-router**: ~6.0.14 (File-based routing)

### Video & Media

-   **expo-av**: Video playback

### UI

-   **react-native-safe-area-context**: Safe area handling
-   **react-native-reanimated**: Animations
-   Custom Design System

## 📱 Screens

### Home Feed (`/(tabs)/index`)

-   Horizontal stories scroll
-   Top trending videos
-   8 browse topics
-   Streaming now section
-   Audio section

### Video Feed (`/(tabs)/video-feed`)

-   Fullscreen vertical swipe videos
-   Video player controls
-   Like/Comment/Share actions
-   User info overlay
-   Music info bar
-   Comments bottom sheet

### Explore (`/(tabs)/explore`)

-   Search bar
-   4 tabs: Videos, Users, Hashtags, Sounds
-   Video grid layout

### Profile (`/(tabs)/profile`)

-   User header (avatar, name, bio)
-   Stats: Following, Followers, Likes
-   3 tabs: Videos, Liked, Saved
-   Video grid

## 🎯 Usage Examples

### Video Player

```tsx
import { VideoPlayer } from '@/src/components/video/VideoPlayer';

<VideoPlayer
    video={videoData}
    isActive={true}
    onComment={() => handleComment(video.id)}
    onShare={() => handleShare()}
/>;
```

### Comments Bottom Sheet

```tsx
import { CommentsBottomSheet } from '@/src/components/video/CommentsBottomSheet';

<CommentsBottomSheet
    comments={commentsData}
    onClose={handleClose}
    onSendComment={handleSendComment}
/>;
```

### Button Component

```tsx
import { Button } from '@/src/components/common';

<Button variant="primary" size="large" onPress={handlePress}>
    Follow
</Button>;
```

## 📚 Documentation

-   [PROGRESS.md](./PROGRESS.md) - Detailed progress tracking
-   [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - Complete project structure

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is private and not licensed for public use.

## 👥 Team

Built with ❤️ using Expo and React Native

---

**Status**: Phase 6 Complete - Video Player System ✅

For detailed progress, see [PROGRESS.md](./PROGRESS.md)

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

-   [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
-   [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

-   [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
-   [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
