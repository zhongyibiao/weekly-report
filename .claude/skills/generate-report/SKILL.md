# /weekly-report

Generate this week's report.

## Steps
1. Run the dev server if not running
2. Call /api/github to fetch commits since last Monday
3. Call /api/summarize to generate the report
4. Open the report page in browser
5. Show the shareable URL

## Implementation

This skill is implemented as a CLI script that automates the weekly report generation workflow.

### Usage
```bash
./scripts/generate-report.sh
```

### What it does
1. Checks if the dev server is running on port 3001, starts it if not
2. Calls the GitHub commits API to fetch this week's commits
3. Calls the summarize API to generate AI-powered summary
4. Opens the report page in the default browser
5. Displays the shareable ngrok URL

### Requirements
- Dev server running or ngrok tunnel active
- GitHub OAuth login completed
- MINMAX_API_KEY configured in environment