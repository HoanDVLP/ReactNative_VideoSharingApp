# 📱 Chức Năng Upload Ảnh và Video

## 🎯 Tổng Quan

Chức năng upload cho phép người dùng đăng ảnh và video lên mạng xã hội với giao diện hiện đại và nhiều tùy chọn chia sẻ.

## ✨ Tính Năng

### 1. **Chọn Media**

-   Chọn ảnh hoặc video từ thư viện
-   Giao diện preview với tỷ lệ 9:16 (phù hợp cho mobile)
-   Hỗ trợ edit và crop media

### 2. **Thông Tin Bài Đăng**

-   **Title**: Tiêu đề bài viết (bắt buộc, tối đa 100 ký tự)
-   **Description**: Mô tả chi tiết (tùy chọn, tối đa 500 ký tự)

### 3. **Hashtags**

-   Thêm nhiều hashtags
-   Hiển thị dạng chips với khả năng xóa
-   Giao diện thân thiện với màu sắc nổi bật

### 4. **Tag Người Dùng**

-   Tag bạn bè hoặc người dùng khác
-   Hiển thị số lượng người được tag

### 5. **Quyền Riêng Tư**

-   **All** (🌍): Mọi người có thể xem
-   **Friends** (👥): Chỉ bạn bè
-   **Only me** (🔒): Chỉ mình tôi

### 6. **Chia Sẻ Đa Nền Tảng**

-   Facebook (📘)
-   Twitter (🐦)
-   Instagram (📷)
-   Toggle on/off cho từng nền tảng

### 7. **Hành Động**

-   **Save Draft** (💾): Lưu nháp để đăng sau
-   **Post on Social** (💗): Đăng ngay lập tức
-   **Review**: Xem trước trước khi đăng

## 📂 Cấu Trúc File

```
src/
├── components/
│   └── upload/
│       ├── MediaPicker.tsx          # Component chọn ảnh/video
│       ├── HashtagInput.tsx         # Component nhập hashtags
│       ├── SocialShareToggle.tsx    # Component toggle mạng xã hội
│       ├── PrivacySelector.tsx      # Component chọn quyền riêng tư
│       └── index.ts                 # Export tất cả components
├── services/
│   └── uploadService.ts             # Service xử lý upload
└── types/
    └── video.types.ts               # Type definitions

app/
├── (tabs)/
│   └── upload.tsx                   # Màn hình upload chính
└── post-review.tsx                  # Màn hình xem trước bài đăng
```

## 🎨 Components

### MediaPicker

```tsx
<MediaPicker mediaUri={mediaUri} onMediaSelected={handleMediaSelected} />
```

### HashtagInput

```tsx
<HashtagInput hashtags={hashtags} onHashtagsChange={setHashtags} />
```

### SocialShareToggle

```tsx
<SocialShareToggle
    platforms={socialPlatforms}
    onToggle={handleTogglePlatform}
/>
```

### PrivacySelector

```tsx
<PrivacySelector selectedOption={privacy} onSelect={setPrivacy} />
```

## 🔧 API Service

### Upload Video

```typescript
import { uploadVideo } from '@/src/services/uploadService';

const result = await uploadVideo(videoUri, thumbnailUri, {
    title: 'My Video',
    description: 'Video description',
    hashtags: ['trending', 'viral'],
    privacy: 'public',
    socialPlatforms: {
        facebook: true,
        twitter: false,
        instagram: true,
    },
});
```

### Upload Image

```typescript
import { uploadImage } from '@/src/services/uploadService';

const result = await uploadImage(imageUri, {
    title: 'My Photo',
    description: 'Photo description',
    hashtags: ['photography'],
    privacy: 'friends',
});
```

### Save Draft

```typescript
import { saveDraft } from '@/src/services/uploadService';

const draft = await saveDraft(mediaUri, {
    title: 'Draft title',
    description: 'Draft description',
});
```

## 🎯 Workflow

1. **Chọn Media**: Người dùng chọn ảnh/video từ thư viện
2. **Điền Thông Tin**: Nhập title, description, hashtags
3. **Chọn Quyền Riêng Tư**: Chọn ai có thể xem bài đăng
4. **Chọn Nền Tảng**: Bật/tắt chia sẻ lên các mạng xã hội
5. **Review** (Tùy chọn): Xem trước bài đăng
6. **Post hoặc Save Draft**: Đăng ngay hoặc lưu nháp

## 📱 Screenshots

### Màn hình Upload

-   Header với nút Close, Title, Review
-   Media picker với placeholder
-   Form nhập thông tin
-   Hashtag chips
-   Privacy selector
-   Social platform toggles
-   Bottom action buttons

### Màn hình Review

-   Preview media
-   Hiển thị tất cả thông tin đã nhập
-   Nút Edit và Looks Good

## 🔐 Permissions Required

```json
{
    "expo-image-picker": {
        "photosPermission": "Allow access to your photos",
        "cameraPermission": "Allow access to camera"
    }
}
```

## 🚀 Sử Dụng

### 1. Navigate đến màn hình upload

```typescript
import { router } from 'expo-router';

router.push('/(tabs)/upload');
```

### 2. Đã có sẵn trong tab navigation

Tab "Upload" đã được tích hợp sẵn trong bottom tab navigation.

## 🎨 Customization

### Màu sắc

Tất cả màu sắc được định nghĩa trong `src/constants/theme.ts`:

-   Primary color: Màu chính cho buttons, tags
-   Gray colors: Màu xám cho text, borders
-   Background: Màu nền

### Typography

Font sizes và weights được định nghĩa trong theme constants.

## 📝 TODO / Improvements

-   [ ] Thêm progress bar khi upload
-   [ ] Hỗ trợ multiple images/videos
-   [ ] Video trimming/editing
-   [ ] Filter và effects cho ảnh
-   [ ] Location tagging
-   [ ] Schedule post
-   [ ] Auto-save draft khi thoát
-   [ ] Upload to cloud storage (AWS S3, Cloudinary)
-   [ ] Video compression trước khi upload

## 🐛 Known Issues

-   Upload video lớn có thể mất thời gian
-   Cần implement actual backend API endpoints
-   Chưa có retry mechanism khi upload fail

## 📚 References

-   [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
-   [React Navigation](https://reactnavigation.org/)
-   [Expo Router](https://expo.github.io/router/docs/)
