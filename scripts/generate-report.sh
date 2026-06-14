#!/bin/bash

# Weekly Report Generation Script
# This script generates a weekly report by:
# 1. Ensuring dev server is running
# 2. Fetching GitHub commits
# 3. Generating AI summary
# 4. Opening report in browser

set -e

PORT=3001
BASE_URL="http://localhost:$PORT"
NGROK_URL="https://expiring-faction-remark.ngrok-free.dev"

echo "=== Weekly Report Generator ==="

# Step 1: Check if dev server is running
echo ""
echo "[1/5] Checking dev server..."
if curl -s "$BASE_URL/api/auth/providers" > /dev/null 2>&1; then
    echo "  ✓ Dev server is running on port $PORT"
else
    echo "  ! Dev server not responding, starting it..."
    npm run dev &
    sleep 8
    echo "  ✓ Dev server started"
fi

# Step 2: Fetch commits from GitHub
echo ""
echo "[2/5] Fetching GitHub commits..."
COMMITS_RESPONSE=$(curl -s "$BASE_URL/api/github/commits")
if echo "$COMMITS_RESPONSE" | grep -q "error"; then
    echo "  ✗ Failed to fetch commits: $(echo $COMMITS_RESPONSE | jq -r '.error // "Unknown error"')"
    echo "  ! Make sure you're logged in via GitHub OAuth"
    exit 1
fi
COMMITS_COUNT=$(echo "$COMMITS_RESPONSE" | jq '.commits | length')
echo "  ✓ Fetched $COMMITS_COUNT commits"

# Step 3: Generate AI summary
echo ""
echo "[3/5] Generating AI summary..."
SUMMARY_RESPONSE=$(curl -s -X POST "$BASE_URL/api/summary" \
    -H "Content-Type: application/json" \
    -d "{\"weekStart\":\"$(date -v -7d +%Y-%m-%d)\",\"weekEnd\":\"$(date +%Y-%m-%d)\"}")
if echo "$SUMMARY_RESPONSE" | grep -q "error"; then
    echo "  ✗ Failed to generate summary"
    exit 1
fi
echo "  ✓ Summary generated"

# Step 4: Open report in browser
echo ""
echo "[4/5] Opening report in browser..."
open "$BASE_URL"
echo "  ✓ Report page opened"

# Step 5: Show shareable URL
echo ""
echo "[5/5] Shareable URL"
echo "  Local:    $BASE_URL"
echo "  Public:   $NGROK_URL"
echo ""
echo "=== Report Generated Successfully ==="
echo ""
echo "Next steps:"
echo "1. Set your weekly goals in the UI"
echo "2. Click 'Generate Summary' to create AI summary"
echo "3. Click 'Export Report' to save as Markdown"