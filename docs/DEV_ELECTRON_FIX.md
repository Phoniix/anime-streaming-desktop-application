# Fixing `npm run dev:electron` Command

## Problem Summary

The `npm run dev:electron` command was not launching Electron despite Vite starting successfully. The script would exit with code 0 without opening the Electron window.

## Issues Encountered

### Issue 1: TypeScript Compiler Not Found
**Error:** `error TS5058: The specified path does not exist: 'tsconfig.node.json'`

**Root Cause:** The `tsc` command was not in the system PATH, so it couldn't be found when called directly.

**Fix:** Changed `tsc` to `npx tsc` in `package.json` scripts to use the local TypeScript compiler from `node_modules`.

```json
"dev:electron": "npx tsc -p tsconfig.node.json && concurrently \"npm run dev\" \"npm run wait-and-launch\""
```

### Issue 2: Missing `.js` Extension in ES Module Import
**Error:** `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../window' imported from .../main.js`

**Root Cause:** In ES modules, local imports must include the `.js` extension, even when importing from TypeScript files.

**Fix:** Updated `electron/main/main.ts` to include the `.js` extension:

```typescript
// Before
import { createWindow } from './window';

// After
import { createWindow } from './window.js';
```

### Issue 3: Script Logic Errors
**Problem:** The `wait-and-launch.cmd` script had duplicate if/else blocks and incorrect error handling, causing it to exit prematurely even when `wait-on` succeeded.

**Fixes Applied:**
1. Removed duplicate if/else blocks
2. Used `goto` labels to ensure clean flow control
3. Removed `call` before `npx electron .` (not needed for executables)
4. Added comprehensive timestamp logging for debugging
5. Ensured script runs from correct directory using `cd /d "%~dp0\.."`

## Final Working Solution

### `package.json` Scripts
```json
{
  "dev:electron": "npx tsc -p tsconfig.node.json && concurrently \"npm run dev\" \"npm run wait-and-launch\"",
  "wait-and-launch": "scripts\\wait-and-launch.cmd"
}
```

### `scripts/wait-and-launch.cmd`
The script now:
1. Ensures it runs from the project root directory
2. Waits for Vite dev server using `wait-on`
3. Launches Electron directly (blocking call)
4. Includes comprehensive logging with timestamps
5. Handles errors gracefully

### Key Changes in `wait-and-launch.cmd`:
- Added `cd /d "%~dp0\.."` at the start to ensure correct working directory
- Used `goto :launch_electron` for clean flow control
- Removed `call` before `npx electron .` (not needed)
- Added timestamp logging throughout
- Simplified error handling logic

### `electron/main/main.ts`
- Added `.js` extension to local import: `import { createWindow } from './window.js';`

## Testing

To verify the fix works:
1. Run `npm run dev:electron`
2. You should see:
   - TypeScript compilation succeeds
   - Vite dev server starts on `http://localhost:3000`
   - `wait-on` detects the server
   - Electron window opens and loads the app
   - Console logs show "Window ready to show"

## Troubleshooting

If Electron still doesn't launch:
1. Check that `dist-electron/electron/main/main.js` exists and has correct imports
2. Verify `dist-electron/electron/preload/preload.js` exists
3. Check console output for any error messages
4. Ensure Vite is running on port 3000 before Electron tries to connect
5. Verify the working directory is correct (should be project root)

## Notes

- The script uses `npx electron .` which blocks until Electron closes
- `concurrently` runs both Vite and the wait-and-launch script in parallel
- The script will keep running until Electron is closed
- All timestamps in logs help debug timing issues
