# Consumet API Self-Hosting Setup

## Status: ⚠️ Setup Complete, Needs Manual Start

Consumet API has been cloned and dependencies installed, but **you need to manually start the server** to see any errors and verify it's working.

## What's Been Done

✅ Repository cloned to `../consumet-api`  
✅ Dependencies installed  
✅ `.env` file created with `PORT=3001`  
✅ TypeScript compiled  

## Next Steps - YOUR ACTION REQUIRED

### Step 1: Start Consumet Server

**Open a NEW terminal window** and run:

```powershell
cd "C:\Users\phoni\independent projects\consumet-api"
npm start
```

**OR** from the project root:

```powershell
npm run start:consumet
```

### Step 2: Verify It's Running

You should see output like:
```
Server listening on http://localhost:3001
```

**Keep this terminal open** - the server must keep running.

### Step 3: Test the API

**In a DIFFERENT terminal** (or after starting in background), run:

```powershell
cd "C:\Users\phoni\independent projects\anime-streaming-desktop-app"
npm run test:api:consumet
```

## Expected Test Results

If Consumet is running correctly, you should see:
- ✅ Health check passes
- ✅ Search anime works
- ✅ Get anime info works
- ✅ Get episodes works

## Troubleshooting

### Server Won't Start

**Check for errors in the terminal** - common issues:
- Missing dependencies: Run `npm install` in `consumet-api` directory
- Port conflict: Change `PORT=3002` in `.env` file
- TypeScript errors: Check if `npm run build` completed successfully

### Tests Fail

- Make sure server is actually running (check terminal output)
- Verify port matches (should be 3001, or whatever you set in `.env`)
- Check if server shows any error messages

### Port Already in Use

If port 3001 is also in use:
1. Edit `../consumet-api/.env`
2. Change `PORT=3001` to `PORT=3002` (or any free port)
3. Update test script: Set `CONSUMET_URL=http://localhost:3002` in environment

## Once Tests Pass

After Consumet is running and tests pass, we can:
1. ✅ Integrate Consumet into the app
2. ✅ Update `StreamingService.ts` to use Consumet
3. ✅ Map AniList IDs to GogoAnime IDs (title matching)
4. ✅ Test video playback

## Files Created

- `scripts/setup-consumet.ps1` - Setup script
- `scripts/start-consumet.ps1` - Quick start script
- `scripts/setup-consumet.md` - Detailed setup guide
- `tests/integration/api/test-consumet-local.js` - Test script
- `docs/CONSUMET_SETUP.md` - This file

## Integration Plan

Once Consumet is verified working:

1. **Update StreamingService.ts:**
   - Change base URL to `http://localhost:3001`
   - Update methods to use Consumet endpoints
   - Handle GogoAnime ID format

2. **Update EpisodeService.ts:**
   - Fetch episodes from Consumet instead of generating them
   - Get actual episode data (titles, thumbnails, etc.)

3. **Title Matching:**
   - Create utility to match AniList titles to GogoAnime IDs
   - Handle variations in titles (e.g., "Naruto" vs "Naruto Shippuden")

4. **Video Player:**
   - Consumet returns direct video URLs (m3u8, mp4, etc.)
   - Can use ReactPlayer directly (no iframe needed)

## Testing Providers

Before using Consumet in production, test which providers work:

```bash
# Test all providers (basic + aggressive tests)
npm run test:api:consumet:providers

# Full performance test suite
npm run test:api:consumet:performance
```

See [CONSUMET_TESTING.md](./CONSUMET_TESTING.md) for testing guide and [CONSUMET_PROVIDER_TEST_RESULTS.md](./CONSUMET_PROVIDER_TEST_RESULTS.md) for test results.

**Recommended Providers** (as of latest tests):
- ✅ **HiAnime**: Fastest (500-2000ms), 70% aggressive success rate
- ✅ **AnimeUnity**: Most reliable (100% success), slower (2000-3000ms)

## Notes

- Consumet must be running for the app to work
- For production, consider deploying to free cloud hosting (Railway, Render, etc.)
- Consumet provides actual streaming URLs, not embeds (better than Cinetaro!)
- Not all providers work - test before using in production
- Implement provider fallback/retry logic for reliability

## Automatic Startup (NEW)

✅ **Consumet now starts automatically with Electron!**

The Electron app will automatically:
1. Check if Consumet API is available (`../consumet-api` directory)
2. Start Consumet as a child process when Electron launches
3. Stop Consumet when Electron closes
4. Handle errors gracefully (app continues even if Consumet fails to start)

### How It Works

- **File**: `electron/utils/consumetManager.ts`
  - Manages Consumet lifecycle
  - Spawns `npm start` in the consumet-api directory
  - Monitors process and handles cleanup

- **Integration**: `electron/main/main.ts`
  - Starts Consumet on app ready
  - Stops Consumet on app quit

### Manual Override

If you want to run Consumet manually instead:
1. Start Consumet manually: `npm run start:consumet`
2. Electron will detect it's already running and skip auto-start
3. You'll see: `[Consumet] Already running on http://localhost:3001`

### Troubleshooting Auto-Start

If Consumet doesn't start automatically:
1. Check console logs for `[Consumet]` messages
2. Verify `../consumet-api` directory exists
3. Ensure `npm install` was run in consumet-api directory
4. Check that port 3001 is available
5. Look for error messages in Electron console (DevTools)

