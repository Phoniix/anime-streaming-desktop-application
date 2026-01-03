# Consumet API Electron Integration

## Overview

Consumet API is now automatically started and managed by Electron as a child process. This eliminates the need to manually start Consumet in a separate terminal.

## Implementation

### Files Created/Modified

1. **`electron/utils/consumetManager.ts`** (NEW)
   - Manages Consumet lifecycle
   - Spawns Consumet as a child process
   - Checks if Consumet is already running
   - Handles cleanup on app exit

2. **`electron/main/main.ts`** (MODIFIED)
   - Starts Consumet on app ready
   - Stops Consumet on app quit/before-quit

### How It Works

1. **On App Start (`app.whenReady`)**:
   - Checks if Consumet directory exists (`../consumet-api`)
   - Checks if Consumet is already running (health check)
   - If not running and directory exists, spawns `npm start` in consumet-api directory
   - Waits 3 seconds and verifies server is responding
   - Logs success/failure to console

2. **On App Exit (`app.on('before-quit')` and `app.on('window-all-closed')`)**:
   - Sends SIGTERM to Consumet process
   - Cleans up process reference

### Features

- ✅ **Automatic startup** - Consumet starts with Electron
- ✅ **Smart detection** - Skips start if already running
- ✅ **Graceful shutdown** - Properly terminates on app close
- ✅ **Error handling** - App continues even if Consumet fails to start
- ✅ **Development logging** - Console logs show Consumet status

### Configuration

- **Port**: `3001` (configurable via `CONSUMET_PORT` in `consumetManager.ts`)
- **Directory**: `../consumet-api` (relative to project root)
- **Startup delay**: 3 seconds (to allow server to initialize)
- **Health check**: `http://localhost:3001/` (root endpoint)

### Console Logs

When Electron starts, you'll see logs like:
```
[Consumet] Starting Consumet API from: C:\Users\...\consumet-api
[Consumet] Will be available at: http://localhost:3001
[Consumet] ✅ Successfully started and verified
```

Or if already running:
```
[Consumet] Already running on http://localhost:3001
```

Or if not set up:
```
[Consumet] Directory not found at: C:\Users\...\consumet-api
[Consumet] Run "npm run setup:consumet" to set up Consumet API
```

## Setup Requirements

Before this integration works, you need to:

1. **Set up Consumet API**:
   ```bash
   npm run setup:consumet
   ```

2. **Verify setup**:
   - Check that `../consumet-api` directory exists
   - Verify `../consumet-api/package.json` exists
   - Ensure dependencies are installed (`npm install` in consumet-api)

## Testing

1. **Start Electron**:
   ```bash
   npm run dev:electron
   ```

2. **Check console output**:
   - Look for `[Consumet]` log messages
   - Verify "Successfully started and verified" message

3. **Verify Consumet is running**:
   - Open browser to `http://localhost:3001/health`
   - Should return 200 OK

4. **Test app functionality**:
   - Try watching an episode
   - Consumet should provide streaming URLs

## Troubleshooting

### Consumet Doesn't Start

**Symptoms**: No `[Consumet]` logs or "Directory not found" message

**Solutions**:
1. Run `npm run setup:consumet` to set up Consumet
2. Verify `../consumet-api` directory exists
3. Check that `package.json` exists in consumet-api directory

### Consumet Starts But Fails Health Check

**Symptoms**: "Process started but server not responding" warning

**Solutions**:
1. Check Consumet console output for errors
2. Verify port 3001 is not already in use
3. Check `../consumet-api/.env` for correct PORT setting
4. Try starting Consumet manually to see error messages:
   ```bash
   cd ../consumet-api
   npm start
   ```

### Port Already in Use

**Symptoms**: Consumet fails to start or health check fails

**Solutions**:
1. Check if Consumet is already running manually
2. Change port in `consumetManager.ts` (CONSUMET_PORT constant)
3. Update `.env` in consumet-api to match

### Process Doesn't Stop on App Close

**Symptoms**: Consumet keeps running after Electron closes

**Solutions**:
1. Check that `stopConsumet()` is being called
2. Manually kill process: `taskkill /F /IM node.exe` (Windows)
3. Verify cleanup handlers are registered in `main.ts`

## Manual Override

If you prefer to run Consumet manually:

1. Start Consumet in a separate terminal:
   ```bash
   npm run start:consumet
   ```

2. Electron will detect it's already running and skip auto-start

3. You'll see: `[Consumet] Already running on http://localhost:3001`

## Future Improvements

- [ ] Add UI indicator for Consumet status
- [ ] Allow configuration via settings/preferences
- [ ] Add retry logic for failed starts
- [ ] Support multiple Consumet instances
- [ ] Add health check endpoint polling

## Notes

- Consumet process output is shown in Electron console (DevTools) in development mode
- In production, output is piped (not shown) to reduce noise
- Process is killed with SIGTERM for graceful shutdown
- If Consumet fails to start, the app continues normally (non-blocking)

