# Starting Consumet API

## Quick Start

1. **Navigate to Consumet directory:**
   ```powershell
   cd ..\consumet-api
   ```

2. **Start the server:**
   ```powershell
   npm start
   ```

3. **You should see output like:**
   ```
   Server listening on http://localhost:3001
   ```

4. **Keep this terminal window open** - the server needs to keep running

5. **In a NEW terminal**, test it:
   ```powershell
   cd "anime-streaming-desktop-app"
   npm run test:api:consumet
   ```

## Troubleshooting

### If you see errors:

**Error: Cannot find module 'dotenv'**
- Run: `npm install`

**Error: Port already in use**
- Change PORT in `.env` file to a different number (e.g., 3002)

**Error: ts-node not found**
- Run: `npm install -g ts-node` or `npm install ts-node --save-dev`

**Server starts but tests fail**
- Make sure the server is actually running (check the terminal output)
- Verify the port matches what's in `.env` (should be 3001)

## Testing Endpoints Manually

Once running, you can test in browser:
- `http://localhost:3001/` - Health check
- `http://localhost:3001/anime/gogoanime/Naruto` - Search anime
- `http://localhost:3001/anime/gogoanime/info/naruto` - Get anime info

## Next Steps

Once Consumet is running and tests pass:
1. We'll integrate it into the app
2. Update StreamingService to use Consumet
3. Map AniList IDs to GogoAnime IDs

