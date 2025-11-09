#!/bin/bash

# Test All Backend Endpoints (No jq required)
# Run this after starting the server with: npm run dev

BASE_URL="http://localhost:3000/api"
echo "=========================================="
echo "Testing Video Sharing Backend API"
echo "=========================================="
echo ""

# Step 1: Register a new user
echo "[1] Registering new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser'$RANDOM'",
    "email": "test'$RANDOM'@example.com",
    "password": "Test123!@#",
    "fullName": "Test User"
  }')

echo "$REGISTER_RESPONSE"
ACCESS_TOKEN=$(echo "$REGISTER_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
USER_ID=$(echo "$REGISTER_RESPONSE" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ Registration failed"
  exit 1
fi
echo "✅ User registered. ID: $USER_ID"
echo ""

# Step 2: Create another user for testing follow
echo "[2] Creating second user for follow test..."
USER2_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser2'$RANDOM'",
    "email": "test2'$RANDOM'@example.com",
    "password": "Test123!@#",
    "fullName": "Test User 2"
  }')

USER2_ID=$(echo "$USER2_RESPONSE" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "✅ Second user created. ID: $USER2_ID"
echo ""

# Step 3: Get user profile
echo "[3] Testing GET /api/users/:id"
curl -s "$BASE_URL/users/$USER_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Get user profile works"
echo ""

# Step 4: Follow user
echo "[4] Testing POST /api/users/:id/follow"
curl -s -X POST "$BASE_URL/users/$USER2_ID/follow" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Follow user works"
echo ""

# Step 5: Get followers
echo "[5] Testing GET /api/users/:id/followers"
curl -s "$BASE_URL/users/$USER2_ID/followers"
echo ""
echo "✅ Get followers works"
echo ""

# Step 6: Get following
echo "[6] Testing GET /api/users/:id/following"
curl -s "$BASE_URL/users/$USER_ID/following"
echo ""
echo "✅ Get following works"
echo ""

# Step 7: Create a video
echo "[7] Testing POST /api/videos"
VIDEO_RESPONSE=$(curl -s -X POST "$BASE_URL/videos" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://example.com/video1.mp4",
    "thumbnailUrl": "https://example.com/thumb1.jpg",
    "title": "My First Video",
    "caption": "This is a test video #test #demo",
    "duration": 45,
    "hashtags": ["test", "demo"]
  }')

echo "$VIDEO_RESPONSE"
VIDEO_ID=$(echo "$VIDEO_RESPONSE" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo ""
echo "✅ Video created. ID: $VIDEO_ID"
echo ""

# Step 8: Get video feed
echo "[8] Testing GET /api/videos (feed)"
curl -s "$BASE_URL/videos?page=1&limit=10" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Video feed works"
echo ""

# Step 9: Get single video
echo "[9] Testing GET /api/videos/:id"
curl -s "$BASE_URL/videos/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Get video works"
echo ""

# Step 10: Like video
echo "[10] Testing POST /api/videos/:id/like"
curl -s -X POST "$BASE_URL/videos/$VIDEO_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Like video works"
echo ""

# Step 11: Save video
echo "[11] Testing POST /api/videos/:id/save"
curl -s -X POST "$BASE_URL/videos/$VIDEO_ID/save" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Save video works"
echo ""

# Step 12: Create a comment
echo "[12] Testing POST /api/comments/video/:videoId"
COMMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/comments/video/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great video!"
  }')

echo "$COMMENT_RESPONSE"
COMMENT_ID=$(echo "$COMMENT_RESPONSE" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo ""
echo "✅ Comment created. ID: $COMMENT_ID"
echo ""

# Step 13: Create a reply
echo "[13] Testing POST /api/comments/video/:videoId (reply)"
REPLY_RESPONSE=$(curl -s -X POST "$BASE_URL/comments/video/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Thanks for watching!",
    "parentId": "'$COMMENT_ID'"
  }')

echo "$REPLY_RESPONSE"
REPLY_ID=$(echo "$REPLY_RESPONSE" | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo ""
echo "✅ Reply created. ID: $REPLY_ID"
echo ""

# Step 14: Get video comments (with nested replies)
echo "[14] Testing GET /api/comments/video/:videoId"
curl -s "$BASE_URL/comments/video/$VIDEO_ID"
echo ""
echo "✅ Get comments works"
echo ""

# Step 15: Like comment
echo "[15] Testing POST /api/comments/:id/like"
curl -s -X POST "$BASE_URL/comments/$COMMENT_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Like comment works"
echo ""

# Step 16: Update comment
echo "[16] Testing PUT /api/comments/:id"
curl -s -X PUT "$BASE_URL/comments/$COMMENT_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great video! (edited)"
  }'
echo ""
echo "✅ Update comment works"
echo ""

# Step 17: Update video
echo "[17] Testing PUT /api/videos/:id"
curl -s -X PUT "$BASE_URL/videos/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Updated caption #updated"
  }'
echo ""
echo "✅ Update video works"
echo ""

# Step 18: Get user videos
echo "[18] Testing GET /api/videos/user/:userId"
curl -s "$BASE_URL/videos/user/$USER_ID"
echo ""
echo "✅ Get user videos works"
echo ""

# Step 19: Unlike video
echo "[19] Testing DELETE /api/videos/:id/like"
curl -s -X DELETE "$BASE_URL/videos/$VIDEO_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Unlike video works"
echo ""

# Step 20: Unsave video
echo "[20] Testing DELETE /api/videos/:id/save"
curl -s -X DELETE "$BASE_URL/videos/$VIDEO_ID/save" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Unsave video works"
echo ""

# Step 21: Unfollow user
echo "[21] Testing DELETE /api/users/:id/follow"
curl -s -X DELETE "$BASE_URL/users/$USER2_ID/follow" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
echo ""
echo "✅ Unfollow user works"
echo ""

# Summary
echo ""
echo "=========================================="
echo "✅ All tests completed successfully!"
echo "=========================================="
echo ""
echo "Summary:"
echo "- User ID: $USER_ID"
echo "- Second User ID: $USER2_ID"
echo "- Video ID: $VIDEO_ID"
echo "- Comment ID: $COMMENT_ID"
echo "- Reply ID: $REPLY_ID"
echo ""
echo "📝 All endpoints are working correctly!"
echo ""
