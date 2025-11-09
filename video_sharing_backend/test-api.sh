#!/bin/bash

# Test API Endpoints
# Make sure server is running on http://localhost:3000

BASE_URL="http://localhost:3000/api"

echo "=== Testing Video Sharing Backend API ==="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo "1. Health Check"
response=$(curl -s http://localhost:3000/health)
if [[ $response == *"ok"* ]]; then
    echo -e "${GREEN}✓ Health check passed${NC}"
else
    echo -e "${RED}✗ Health check failed${NC}"
fi
echo ""

# Test 2: Register User
echo "2. Register new user"
register_response=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser'$(date +%s)'",
    "email": "test'$(date +%s)'@example.com",
    "password": "password123",
    "fullName": "Test User"
  }')
  
if [[ $register_response == *"accessToken"* ]]; then
    echo -e "${GREEN}✓ User registration successful${NC}"
    ACCESS_TOKEN=$(echo $register_response | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
    USER_ID=$(echo $register_response | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
    echo "Access Token: ${ACCESS_TOKEN:0:20}..."
    echo "User ID: $USER_ID"
else
    echo -e "${RED}✗ User registration failed${NC}"
    echo "Response: $register_response"
fi
echo ""

# Test 3: Login
echo "3. Login"
login_response=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$(date +%s -d '1 second ago')'@example.com",
    "password": "password123"
  }')
  
if [[ $login_response == *"accessToken"* ]]; then
    echo -e "${GREEN}✓ Login successful${NC}"
else
    echo -e "${RED}✗ Login failed (expected - using old timestamp)${NC}"
fi
echo ""

# Test 4: Get Current User
echo "4. Get current user"
me_response=$(curl -s -X GET $BASE_URL/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN")
  
if [[ $me_response == *"$USER_ID"* ]]; then
    echo -e "${GREEN}✓ Get current user successful${NC}"
else
    echo -e "${RED}✗ Get current user failed${NC}"
fi
echo ""

# Test 5: Create Video
echo "5. Create video"
video_response=$(curl -s -X POST $BASE_URL/videos \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://example.com/video.mp4",
    "thumbnailUrl": "https://example.com/thumb.jpg",
    "caption": "Test video caption",
    "hashtags": ["test", "demo"],
    "duration": 30
  }')
  
if [[ $video_response == *"videoUrl"* ]]; then
    echo -e "${GREEN}✓ Video creation successful${NC}"
    VIDEO_ID=$(echo $video_response | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
    echo "Video ID: $VIDEO_ID"
else
    echo -e "${RED}✗ Video creation failed${NC}"
    echo "Response: $video_response"
fi
echo ""

# Test 6: Get Video Feed
echo "6. Get video feed"
feed_response=$(curl -s -X GET "$BASE_URL/videos?limit=5")
if [[ $feed_response == *"videos"* ]]; then
    echo -e "${GREEN}✓ Get video feed successful${NC}"
else
    echo -e "${RED}✗ Get video feed failed${NC}"
fi
echo ""

# Test 7: Like Video
if [ ! -z "$VIDEO_ID" ]; then
    echo "7. Like video"
    like_response=$(curl -s -X POST $BASE_URL/videos/$VIDEO_ID/like \
      -H "Authorization: Bearer $ACCESS_TOKEN")
    
    if [[ $like_response == *"message"* ]] || [[ $like_response == *"liked"* ]]; then
        echo -e "${GREEN}✓ Like video successful${NC}"
    else
        echo -e "${RED}✗ Like video failed${NC}"
    fi
    echo ""
fi

# Test 8: Create Comment
if [ ! -z "$VIDEO_ID" ]; then
    echo "8. Create comment"
    comment_response=$(curl -s -X POST $BASE_URL/comments/video/$VIDEO_ID \
      -H "Authorization: Bearer $ACCESS_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "text": "This is a test comment!"
      }')
    
    if [[ $comment_response == *"text"* ]]; then
        echo -e "${GREEN}✓ Create comment successful${NC}"
        COMMENT_ID=$(echo $comment_response | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
        echo "Comment ID: $COMMENT_ID"
    else
        echo -e "${RED}✗ Create comment failed${NC}"
        echo "Response: $comment_response"
    fi
    echo ""
fi

# Test 9: Get Video Comments
if [ ! -z "$VIDEO_ID" ]; then
    echo "9. Get video comments"
    comments_response=$(curl -s -X GET $BASE_URL/comments/video/$VIDEO_ID)
    
    if [[ $comments_response == *"comments"* ]] || [[ $comments_response == *"[]"* ]]; then
        echo -e "${GREEN}✓ Get comments successful${NC}"
    else
        echo -e "${RED}✗ Get comments failed${NC}"
    fi
    echo ""
fi

# Test 10: Get User Profile
if [ ! -z "$USER_ID" ]; then
    echo "10. Get user profile"
    profile_response=$(curl -s -X GET $BASE_URL/users/$USER_ID)
    
    if [[ $profile_response == *"username"* ]]; then
        echo -e "${GREEN}✓ Get user profile successful${NC}"
    else
        echo -e "${RED}✗ Get user profile failed${NC}"
    fi
    echo ""
fi

echo "=== Test Suite Completed ==="
