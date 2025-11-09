# 📹 Video Sharing App - React Native

Ứng dụng chia sẻ video giống TikTok/Instagram Reels được xây dựng với React Native và Expo.

## 🏗️ **Kiến trúc dự án**

```
video_sharing_app/
├── app/                          # Expo Router - File-based routing
│   ├── (tabs)/                   # Tab navigation
│   │   ├── index.tsx            # Home Feed
│   │   ├── explore.tsx          # Search/Explore
│   │   ├── upload.tsx           # Upload Video
│   │   ├── notifications.tsx    # Friends/Notifications
│   │   ├── profile.tsx          # User Profile
│   │   └── _layout.tsx          # Tabs layout
│   ├── _layout.tsx              # Root layout
│   └── modal.tsx                # Modal screen
│
├── src/                         # Source code
│   ├── components/              # Reusable components
│   │   ├── common/             # Common UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── index.ts
│   │   └── video/              # Video-specific components
│   │       ├── VideoCard.tsx
│   │       ├── StoryCircle.tsx
│   │       └── index.ts
│   │
│   ├── types/                  # TypeScript definitions
│   │   ├── user.types.ts
│   │   ├── video.types.ts
│   │   └── index.ts
│   │
│   ├── constants/              # Constants & Theme
│   │   ├── theme.ts           # Colors, Typography, Spacing
│   │   └── index.ts
│   │
│   ├── utils/                  # Utilities
│   │   └── mockData.ts        # Mock data for development
│   │
│   └── services/               # API services (future)
│
├── assets/                     # Static assets
│   └── images/
│
├── constants/                  # Old constants (legacy)
├── components/                 # Old components (legacy)
├── hooks/                      # Custom hooks (legacy)
└── package.json
```

---

## 🎨 **Design System**

### **Colors**

```typescript
Primary: #FF2D55 (Pink)
Secondary: Blue, Purple, Yellow, Green, Orange
Neutral: Gray scales (50-900)
Semantic: Success, Warning, Error, Info
```

### **Typography**

```typescript
Sizes: xs(12) | sm(14) | base(16) | lg(18) | xl(20) | 2xl(24) | 3xl(30) | 4xl(36)
Weights: regular(400) | medium(500) | semiBold(600) | bold(700)
```

### **Spacing**

```typescript
xs(4) | sm(8) | md(12) | base(16) | lg(20) | xl(24) | 2xl(32) | 3xl(40) | 4xl(48) | 5xl(64)
```

---

## 📱 **Màn hình chính**

### **1. Home Feed** (`app/(tabs)/index.tsx`)

-   ✅ Stories horizontal scroll
-   ✅ Top trending videos
-   ✅ Browse topics grid (8 categories)
-   ✅ Streaming live videos
-   ✅ Audio podcasts section

### **2. Explore** (`app/(tabs)/explore.tsx`)

-   ✅ Search bar
-   ✅ Tabs: Trending, Accounts, Streaming, Audio
-   ✅ Video grid 2 columns

### **3. Upload** (`app/(tabs)/upload.tsx`)

-   ⏳ Record video
-   ⏳ Select from gallery
-   ⏳ Add filters & audio
-   ⏳ Post settings

### **4. Notifications** (`app/(tabs)/notifications.tsx`)

-   ⏳ Friend requests
-   ⏳ Likes & comments
-   ⏳ Followers

### **5. Profile** (`app/(tabs)/profile.tsx`)

-   ✅ User info & avatar
-   ✅ Stats: Following, Followers, Likes
-   ✅ Tabs: My Videos, My Images, Liked
-   ✅ Video grid display

---

## 🧩 **Components**

### **Common Components** (`src/components/common/`)

#### **Button**

```tsx
<Button
    title="Follow"
    variant="primary|secondary|outline|ghost|danger"
    size="sm|md|lg"
    fullWidth={false}
    loading={false}
    icon={<Icon />}
/>
```

#### **Input**

```tsx
<Input
    label="Email"
    placeholder="Enter email"
    error="Error message"
    hint="Helper text"
    leftIcon={<Icon />}
    rightIcon={<Icon />}
/>
```

#### **Avatar**

```tsx
<Avatar
    uri="https://..."
    size="xs|sm|md|lg|xl"
    showBorder={true}
    borderColor="#FF2D55"
/>
```

#### **Badge**

```tsx
<Badge
    label="LIVE"
    variant="primary|success|warning|error|info"
    size="sm|md"
    dot={false}
/>
```

### **Video Components** (`src/components/video/`)

#### **VideoCard**

```tsx
<VideoCard video={videoData} showUser={true} onPress={() => {}} />
```

#### **StoryCircle**

```tsx
<StoryCircle story={storyData} onPress={() => {}} />
```

---

## 📊 **Types**

### **User**

```typescript
interface User {
    id: string;
    username: string;
    fullName: string;
    avatar: string;
    bio?: string;
    verified?: boolean;
    followersCount: number;
    followingCount: number;
    likesCount: number;
    isFollowing?: boolean;
}
```

### **Video**

```typescript
interface Video {
    id: string;
    title: string;
    description?: string;
    thumbnail: string;
    videoUrl: string;
    duration: number;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    isLiked?: boolean;
    isSaved?: boolean;
    user: User;
    hashtags?: string[];
    music?: Music;
    createdAt: string;
    isLive?: boolean;
}
```

---

## 🚀 **Getting Started**

### **1. Install Dependencies**

```bash
npm install
```

### **2. Start Development Server**

```bash
npm start
```

### **3. Run on specific platform**

```bash
npm run android   # Android
npm run ios       # iOS
npm run web       # Web
```

---

## 📝 **Coding Standards**

### **1. File Naming**

-   Components: `PascalCase.tsx` (Button.tsx, VideoCard.tsx)
-   Types: `camelCase.types.ts` (user.types.ts, video.types.ts)
-   Utils: `camelCase.ts` (mockData.ts, validation.ts)
-   Constants: `camelCase.ts` (theme.ts, config.ts)

### **2. Component Structure**

```tsx
/**
 * Component description
 * Additional details
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ComponentProps {
    // Props definition
}

export const Component: React.FC<ComponentProps> = ({ props }) => {
    // Hooks
    // Handlers
    // Render
    return <View>...</View>;
};

const styles = StyleSheet.create({
    // Styles
});
```

### **3. TypeScript**

-   ✅ Strict mode enabled
-   ✅ No `any` types
-   ✅ Interface for props
-   ✅ Type imports

### **4. Imports Order**

1. React & React Native
2. Third-party libraries
3. @/src imports (types, constants, components)
4. Relative imports
5. Assets

---

## ⏭️ **Next Steps**

### **Chức năng cần phát triển:**

1. **Video Player** - Fullscreen với controls
2. **Comments System** - Bình luận & replies
3. **Live Streaming** - Xem live với reactions
4. **Camera/Upload** - Quay & chỉnh sửa video
5. **Authentication** - Login/Register
6. **API Integration** - Connect backend
7. **State Management** - Redux/Zustand
8. **Notifications** - Push notifications
9. **Social Features** - Follow, Like, Share
10. **Search & Filters** - Advanced search

---

## 📚 **Tech Stack**

-   **Framework**: React Native 0.81.5
-   **Navigation**: Expo Router 6.0.14
-   **Language**: TypeScript 5.9.2
-   **Animation**: Reanimated 4.1.1
-   **Charts**: React Native Chart Kit
-   **Database**: Expo SQLite
-   **State**: React Hooks (tạm thời)

---

## 👨‍💻 **Development Notes**

-   Mock data được sử dụng trong `src/utils/mockData.ts`
-   Theme được định nghĩa tập trung trong `src/constants/theme.ts`
-   Components được tổ chức theo feature (common, video)
-   TypeScript strict mode để đảm bảo type safety

---

## 📄 **License**

MIT License - Video Sharing App

---

**Status**: 🟢 Development Phase 1 - Core UI Complete ✅
