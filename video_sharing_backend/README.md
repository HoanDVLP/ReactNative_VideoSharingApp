# Video Sharing Backend API

Backend API cho ứng dụng Video Sharing được xây dựng với Node.js, Express, MongoDB, và TypeScript.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd video_sharing_backend
npm install
```

### 2. Setup Environment Variables

Copy file `.env.example` thành `.env` và cập nhật các giá trị:

```bash
cp .env.example .env
```

**Chỉnh sửa `.env`:**

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/video_sharing_app
JWT_SECRET=your_super_secret_key_here
FRONTEND_URL=http://localhost:8081
```

### 3. Install & Start MongoDB

**Option 1: Local MongoDB**

```bash
# Download MongoDB từ: https://www.mongodb.com/try/download/community
# Start MongoDB service
mongod
```

**Option 2: MongoDB Atlas (Cloud)**

-   Đăng ký tại: https://www.mongodb.com/cloud/atlas
-   Tạo cluster miễn phí
-   Get connection string và paste vào `MONGODB_URI`

### 4. Start Development Server

```bash
npm run dev
```

Server sẽ chạy tại: http://localhost:3000

### 5. Test API

```bash
curl http://localhost:3000/health
# Response: {"status":"ok","timestamp":"..."}
```

---

## 📦 Tech Stack

-   **Runtime:** Node.js
-   **Framework:** Express.js
-   **Language:** TypeScript
-   **Database:** MongoDB (with Mongoose ODM)
-   **Authentication:** JWT (JSON Web Tokens)
-   **File Upload:** Multer
-   **Cloud Storage:** AWS S3 / Cloudinary
-   **Real-time:** Socket.io
-   **Validation:** Express-validator

---

## 📁 Project Structure

```
video_sharing_backend/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # MongoDB models
│   │   ├── User.ts
│   │   ├── Video.ts
│   │   ├── Comment.ts
│   │   ├── Follow.ts
│   │   ├── Like.ts
│   │   └── Save.ts
│   ├── routes/          # API routes (TODO)
│   ├── controllers/     # Request handlers (TODO)
│   ├── middleware/      # Custom middleware (TODO)
│   ├── services/        # Business logic (TODO)
│   ├── utils/           # Helper functions (TODO)
│   └── server.ts        # Main entry point
├── uploads/             # Temporary file uploads
├── .env                 # Environment variables
├── .env.example         # Example env file
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🗃️ Database Models

### User

```typescript
{
    username: string(unique);
    email: string(unique);
    password: string(hashed);
    fullName: string;
    avatar: string;
    bio: string;
    website: string;
    verified: boolean;
    followersCount: number;
    followingCount: number;
    likesCount: number;
}
```

### Video

```typescript
{
  userId: ObjectId (ref: User)
  title: string
  description: string
  videoUrl: string (S3/Cloudinary URL)
  thumbnail: string
  duration: number
  viewsCount: number
  likesCount: number
  commentsCount: number
  sharesCount: number
  hashtags: string[]
  music: { title, artist, url }
}
```

### Comment (with nested replies)

```typescript
{
  videoId: ObjectId (ref: Video)
  userId: ObjectId (ref: User)
  content: string
  parentId: ObjectId (ref: Comment, null for root)
  likesCount: number
  repliesCount: number
}
```

### Follow

```typescript
{
  followerId: ObjectId (ref: User)
  followingId: ObjectId (ref: User)
}
```

### Like

```typescript
{
  userId: ObjectId (ref: User)
  videoId: ObjectId (ref: Video)
}
```

### Save

```typescript
{
  userId: ObjectId (ref: User)
  videoId: ObjectId (ref: Video)
}
```

---

## 🔐 API Endpoints (Planned)

### Authentication

```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
POST   /api/auth/refresh     - Refresh access token
POST   /api/auth/logout      - Logout user
```

### Users

```
GET    /api/users/:id              - Get user profile
PUT    /api/users/:id              - Update user profile
POST   /api/users/:id/follow       - Follow user
DELETE /api/users/:id/unfollow     - Unfollow user
GET    /api/users/:id/followers    - Get followers list
GET    /api/users/:id/following    - Get following list
```

### Videos

```
GET    /api/videos                 - Get video feed
POST   /api/videos                 - Upload video
GET    /api/videos/:id             - Get video detail
DELETE /api/videos/:id             - Delete video
POST   /api/videos/:id/like        - Like video
DELETE /api/videos/:id/unlike      - Unlike video
POST   /api/videos/:id/save        - Save video
DELETE /api/videos/:id/unsave      - Unsave video
GET    /api/users/:id/videos       - Get user videos
GET    /api/users/:id/liked-videos - Get liked videos
GET    /api/users/:id/saved-videos - Get saved videos
```

### Comments

```
GET    /api/videos/:id/comments    - Get video comments
POST   /api/videos/:id/comments    - Add comment
POST   /api/comments/:id/reply     - Reply to comment
POST   /api/comments/:id/like      - Like comment
DELETE /api/comments/:id           - Delete comment
```

### Search

```
GET    /api/search/users?q=keyword     - Search users
GET    /api/search/videos?q=keyword    - Search videos
GET    /api/search/hashtags?q=keyword  - Search hashtags
```

---

## 🛠️ Development

### Available Scripts

```bash
# Development với hot reload
npm run dev

# Build TypeScript
npm run build

# Production
npm start

# Run tests (TODO)
npm test
```

### Add New Dependency

```bash
npm install package-name
npm install --save-dev @types/package-name  # If TypeScript types needed
```

---

## ☁️ AWS S3 Setup (Video Storage)

### 1. Create S3 Bucket

-   Đăng nhập AWS Console
-   Tạo bucket mới (e.g., `my-video-app-uploads`)
-   Enable public access cho videos/thumbnails

### 2. Get Access Keys

-   IAM → Users → Create User
-   Attach policy: `AmazonS3FullAccess`
-   Generate Access Key & Secret

### 3. Update .env

```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=my-video-app-uploads
```

---

## 🔄 Alternative: Cloudinary Setup

Cloudinary dễ setup hơn S3 và free tier khá tốt:

### 1. Sign Up

-   https://cloudinary.com/users/register/free

### 2. Get API Keys

-   Dashboard → Account Details

### 3. Update .env

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🚀 Deployment

### Heroku

```bash
heroku create your-app-name
git push heroku main
heroku config:set MONGODB_URI=your_mongo_atlas_uri
heroku config:set JWT_SECRET=your_secret
```

### Railway

-   Connect GitHub repo
-   Add environment variables
-   Auto deploy on push

### DigitalOcean / AWS EC2

-   Setup Node.js server
-   Install MongoDB / Use Atlas
-   Configure nginx reverse proxy
-   Setup PM2 for process management

---

## 📝 TODO

-   [ ] Implement authentication routes
-   [ ] Implement user CRUD endpoints
-   [ ] Implement video upload với S3/Cloudinary
-   [ ] Implement comments với nested replies
-   [ ] Add input validation
-   [ ] Add rate limiting
-   [ ] Add caching với Redis
-   [ ] Implement Socket.io for real-time
-   [ ] Add unit tests
-   [ ] Add API documentation (Swagger)
-   [ ] Setup CI/CD

---

## 🤝 Contributing

1. Fork repo
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

MIT License

---

## 📞 Support

Nếu gặp issues:

1. Check `.env` configuration
2. Verify MongoDB connection
3. Check console logs
4. Restart server

**Common Issues:**

**MongoDB Connection Failed:**

```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

**Port already in use:**

```bash
# Kill process on port 3000
npx kill-port 3000
# Or change PORT in .env
```

---

Happy Coding! 🎉
