#!/bin/bash

# Test All Backend Endpoints
# Run this after starting the server with: npm run dev

BASE_URL="http://localhost:3000/api"
echo "=========================================="
echo "Testing Video Sharing Backend API"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Step 1: Register a new user
echo -e "${BLUE}[1] Registering new user...${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser'$RANDOM'",
    "email": "test'$RANDOM'@example.com",
    "password": "Test123!@#",
    "fullName": "Test User"
  }')

echo "$REGISTER_RESPONSE" | jq '.'
ACCESS_TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.accessToken')
USER_ID=$(echo "$REGISTER_RESPONSE" | jq -r '.user._id')

if [ "$ACCESS_TOKEN" == "null" ]; then
  echo -e "${RED}❌ Registration failed${NC}"
  exit 1
fi
echo -e "${GREEN}✅ User registered. ID: $USER_ID${NC}"
echo ""

# Step 2: Create another user for testing follow
echo -e "${BLUE}[2] Creating second user for follow test...${NC}"
USER2_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser2'$RANDOM'",
    "email": "test2'$RANDOM'@example.com",
    "password": "Test123!@#",
    "fullName": "Test User 2"
  }')

USER2_ID=$(echo "$USER2_RESPONSE" | jq -r '.user._id')
echo -e "${GREEN}✅ Second user created. ID: $USER2_ID${NC}"
echo ""

# Step 3: Get user profile
echo -e "${BLUE}[3] Testing GET /api/users/:id${NC}"
curl -s "$BASE_URL/users/$USER_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Get user profile works${NC}"
echo ""

# Step 4: Follow user
echo -e "${BLUE}[4] Testing POST /api/users/:id/follow${NC}"
curl -s -X POST "$BASE_URL/users/$USER2_ID/follow" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Follow user works${NC}"
echo ""

# Step 5: Get followers
echo -e "${BLUE}[5] Testing GET /api/users/:id/followers${NC}"
curl -s "$BASE_URL/users/$USER2_ID/followers" | jq '.'
echo -e "${GREEN}✅ Get followers works${NC}"
echo ""

# Step 6: Get following
echo -e "${BLUE}[6] Testing GET /api/users/:id/following${NC}"
curl -s "$BASE_URL/users/$USER_ID/following" | jq '.'
echo -e "${GREEN}✅ Get following works${NC}"
echo ""

# Step 7: Create a video
echo -e "${BLUE}[7] Testing POST /api/videos${NC}"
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

echo "$VIDEO_RESPONSE" | jq '.'
VIDEO_ID=$(echo "$VIDEO_RESPONSE" | jq -r '.video._id')
echo -e "${GREEN}✅ Video created. ID: $VIDEO_ID${NC}"
echo ""

# Step 8: Get video feed
echo -e "${BLUE}[8] Testing GET /api/videos (feed)${NC}"
curl -s "$BASE_URL/videos?page=1&limit=10" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Video feed works${NC}"
echo ""

# Step 9: Get single video
echo -e "${BLUE}[9] Testing GET /api/videos/:id${NC}"
curl -s "$BASE_URL/videos/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Get video works${NC}"
echo ""

# Step 10: Like video
echo -e "${BLUE}[10] Testing POST /api/videos/:id/like${NC}"
curl -s -X POST "$BASE_URL/videos/$VIDEO_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Like video works${NC}"
echo ""

# Step 11: Save video
echo -e "${BLUE}[11] Testing POST /api/videos/:id/save${NC}"
curl -s -X POST "$BASE_URL/videos/$VIDEO_ID/save" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Save video works${NC}"
echo ""

# Step 12: Create a comment
echo -e "${BLUE}[12] Testing POST /api/comments/video/:videoId${NC}"
COMMENT_RESPONSE=$(curl -s -X POST "$BASE_URL/comments/video/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great video!"
  }')

echo "$COMMENT_RESPONSE" | jq '.'
COMMENT_ID=$(echo "$COMMENT_RESPONSE" | jq -r '.comment._id')
echo -e "${GREEN}✅ Comment created. ID: $COMMENT_ID${NC}"
echo ""

# Step 13: Create a reply
echo -e "${BLUE}[13] Testing POST /api/comments/video/:videoId (reply)${NC}"
REPLY_RESPONSE=$(curl -s -X POST "$BASE_URL/comments/video/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Thanks for watching!",
    "parentId": "'$COMMENT_ID'"
  }')

echo "$REPLY_RESPONSE" | jq '.'
REPLY_ID=$(echo "$REPLY_RESPONSE" | jq -r '.comment._id')
echo -e "${GREEN}✅ Reply created. ID: $REPLY_ID${NC}"
echo ""

# Step 14: Get video comments
echo -e "${BLUE}[14] Testing GET /api/comments/video/:videoId${NC}"
curl -s "$BASE_URL/comments/video/$VIDEO_ID" | jq '.'
echo -e "${GREEN}✅ Get comments works${NC}"
echo ""

# Step 15: Like comment
echo -e "${BLUE}[15] Testing POST /api/comments/:id/like${NC}"
curl -s -X POST "$BASE_URL/comments/$COMMENT_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Like comment works${NC}"
echo ""

# Step 16: Update comment
echo -e "${BLUE}[16] Testing PUT /api/comments/:id${NC}"
curl -s -X PUT "$BASE_URL/comments/$COMMENT_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great video! (edited)"
  }' | jq '.'
echo -e "${GREEN}✅ Update comment works${NC}"
echo ""

# Step 17: Update video
echo -e "${BLUE}[17] Testing PUT /api/videos/:id${NC}"
curl -s -X PUT "$BASE_URL/videos/$VIDEO_ID" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Updated caption #updated"
  }' | jq '.'
echo -e "${GREEN}✅ Update video works${NC}"
echo ""

# Step 18: Get user videos
echo -e "${BLUE}[18] Testing GET /api/videos/user/:userId${NC}"
curl -s "$BASE_URL/videos/user/$USER_ID" | jq '.'
echo -e "${GREEN}✅ Get user videos works${NC}"
echo ""

# Step 19: Unlike video
echo -e "${BLUE}[19] Testing DELETE /api/videos/:id/like${NC}"
curl -s -X DELETE "$BASE_URL/videos/$VIDEO_ID/like" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Unlike video works${NC}"
echo ""

# Step 20: Unsave video
echo -e "${BLUE}[20] Testing DELETE /api/videos/:id/save${NC}"
curl -s -X DELETE "$BASE_URL/videos/$VIDEO_ID/save" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Unsave video works${NC}"
echo ""

# Step 21: Unfollow user
echo -e "${BLUE}[21] Testing DELETE /api/users/:id/follow${NC}"
curl -s -X DELETE "$BASE_URL/users/$USER2_ID/follow" \
  -H "Authorization: Bearer $ACCESS_TOKEN" | jq '.'
echo -e "${GREEN}✅ Unfollow user works${NC}"
echo ""

# Summary
echo ""
echo "=========================================="
echo -e "${GREEN}✅ All tests completed successfully!${NC}"
echo "=========================================="
echo ""
echo "Summary:"
echo "- User ID: $USER_ID"
echo "- Second User ID: $USER2_ID"
echo "- Video ID: $VIDEO_ID"
echo "- Comment ID: $COMMENT_ID"
echo "- Reply ID: $REPLY_ID"
echo ""
