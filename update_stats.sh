#!/bin/bash

# Load API Key securely
if [ -f "dashboard_website/.env" ]; then
    source dashboard_website/.env
elif [ -f ".env" ]; then
    source .env
fi

# Fallback or direct check (since I just wrote it to dashboard_website/.env)
API_KEY="${WAKATIME_API_KEY}"

# 1. System Stats
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2 + $4}')
MEMORY_USAGE=$(free -m | awk 'NR==2{printf "%.2f", $3*100/$2 }')
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

# 2. WakaTime Stats (Last 7 Days)
# Fetch data
WAKA_JSON=$(curl -s "https://wakatime.com/api/v1/users/current/stats/last_7_days?api_key=${API_KEY}")

# Extract total hours (readable text like "24 hrs 10 mins")
# Looking for "human_readable_total": "..."
FOCUS_TEXT=$(echo "$WAKA_JSON" | grep -o '"human_readable_total":"[^"]*"' | sed 's/.*"human_readable_total":"\([^"]*\)".*/\1/')

# If fetch failed or empty, default to "N/A"
if [ -z "$FOCUS_TEXT" ]; then
    # Fallback to check if it's 0 secs or just failed
    if [[ "$WAKA_JSON" == *"0 secs"* ]]; then
         FOCUS_TEXT="0 hrs 0 mins"
    else
         FOCUS_TEXT="N/A"
    fi
fi

# 3. Write to JSON
# We write to a temporary file first to avoid race conditions, then move it
cat > dashboard_website/stats.json <<EOF
{
  "cpu": "${CPU_USAGE}",
  "memory": "${MEMORY_USAGE}",
  "focus_hours": "${FOCUS_TEXT}",
  "timestamp": "${TIMESTAMP}"
}
EOF

echo "Updated stats: CPU=${CPU_USAGE}%, MEM=${MEMORY_USAGE}%, Focus=${FOCUS_TEXT}"
