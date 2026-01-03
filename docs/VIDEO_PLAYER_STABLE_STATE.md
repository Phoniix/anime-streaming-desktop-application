# VideoPlayer Component - Stable State Documentation

## Overview
This document outlines the critical configuration and implementation details for the `VideoPlayer` component to maintain its stable, working state. Any changes to these areas should be carefully tested to avoid regressions.

## Critical Configuration

### 1. HLS Stream Support (CRITICAL)
The VideoPlayer relies on ReactPlayer with HLS.js for `.m3u8` streams from Consumet providers.

**Required Configuration:**
```typescript
config={{
  file: {
    forceHLS: true, // MUST be true for .m3u8 streams
    attributes: {
      controlsList: 'nodownload',
    },
    hlsOptions: {
      enableWorker: true,
      lowLatencyMode: false,
      backBufferLength: 90,
    },
  },
}}
```

**Why it's critical:**
- Without `forceHLS: true`, HLS streams won't load properly
- HLS.js options ensure compatibility with various stream providers
- This configuration was tested and verified to work with HiAnime and AnimeUnity providers

### 2. React Hooks Order (CRITICAL - DO NOT BREAK)
All hooks MUST be called before any conditional returns. This is a React requirement.

**Correct Pattern:**
```typescript
export default function VideoPlayer({ url, initialTime, ... }) {
  // 1. All useState hooks first
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [hasSeeked, setHasSeeked] = useState(false);
  
  // 2. All useRef hooks
  const playerRef = useRef<ReactPlayer>(null);
  
  // 3. All useEffect hooks (before any returns)
  useEffect(() => {
    // Hook logic
  }, [dependencies]);
  
  // 4. Event handlers
  const handleError = (error) => { ... };
  
  // 5. Early returns AFTER all hooks
  if (!url || url.trim() === '') {
    return <ErrorComponent />;
  }
  
  // 6. Main render
  return <ReactPlayer ... />;
}
```

**Common Pitfall:**
❌ **NEVER** place hooks after conditional returns:
```typescript
// WRONG - This breaks React Hooks rules
if (!url) return <Error />;
useEffect(() => { ... }); // This will cause "Rendered more hooks" error
```

**Why it's critical:**
- React requires hooks to be called in the same order on every render
- Conditional returns change the hook order, causing runtime errors
- This has caused multiple regressions in the past

### 3. Error Handling

**Error Handler Implementation:**
```typescript
const handleError = (error: any) => {
  console.error('[VideoPlayer] Error:', error);
  console.error('[VideoPlayer] Error details:', {
    type: error?.type,
    message: error?.message,
    url: url,
    isHLS: url.includes('.m3u8'),
  });
  
  // Provide user-friendly error messages
  let errorMessage = 'Failed to load video';
  if (error?.type === 'networkError' || error?.message?.includes('network')) {
    errorMessage = 'Network error: Unable to load video. Check your internet connection.';
  } else if (error?.type === 'hlsError' || error?.message?.includes('hls')) {
    errorMessage = 'HLS stream error: Video format not supported or stream unavailable.';
  } else if (error?.message) {
    errorMessage = error.message;
  }
  
  setPlayerError(errorMessage);
};
```

**Why it's important:**
- Detailed logging helps debug video loading issues
- User-friendly error messages improve UX
- Different error types require different handling

### 4. Resume/Seek Functionality

**Initial Time Seeking:**
The component supports seeking to a specific time when the video loads (for resume functionality).

**Implementation:**
```typescript
const handleReady = () => {
  setPlayerError(null);
  
  // Seek to initial time if provided
  if (initialTime && initialTime > 0 && !hasSeeked && playerRef.current) {
    setTimeout(() => {
      try {
        if (playerRef.current) {
          playerRef.current.seekTo(initialTime, 'seconds');
          setHasSeeked(true);
        }
      } catch (error) {
        console.error('[VideoPlayer] Error seeking:', error);
      }
    }, 500); // Delay ensures player is fully ready
  }
  
  onReady?.();
};

// Reset hasSeeked when URL or initialTime changes
useEffect(() => {
  setHasSeeked(false);
}, [url, initialTime]);

// Fallback seek via useEffect for cases where handleReady isn't called
useEffect(() => {
  if (initialTime && initialTime > 0 && !hasSeeked && playerRef.current) {
    const timeout = setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.seekTo(initialTime, 'seconds');
        setHasSeeked(true);
      }
    }, 1000);
    return () => clearTimeout(timeout);
  }
}, [initialTime, hasSeeked]);
```

**Why the dual approach:**
- `handleReady` callback is the primary method
- `useEffect` provides a fallback if `handleReady` isn't called
- The timeout ensures the player is fully initialized before seeking

### 5. URL Validation

**Required Check:**
```typescript
// Validate URL before rendering
if (!url || url.trim() === '') {
  return (
    <div className="video-player">
      <div className="video-player__error">
        <p>⚠️ No Video URL</p>
        <p>Video source URL is missing</p>
      </div>
    </div>
  );
}
```

**Why it's important:**
- Prevents ReactPlayer from receiving invalid URLs
- Provides clear feedback when URL is missing
- Avoids confusing error messages from ReactPlayer

## Dependencies

### Required Packages
- `react-player`: Video player library supporting multiple formats
- `hls.js`: HLS stream support (bundled with react-player)

### Version Compatibility
Current stable configuration works with:
- React 18+
- react-player 2.x
- Electron with webSecurity disabled in development

## Integration with WatchPage

### Important Patterns

**1. State Management:**
```typescript
// WatchPage manages video sources and quality selection
const [videoSources, setVideoSources] = useState<StreamingResult | null>(null);
const [selectedQuality, setSelectedQuality] = useState<string>('auto');

// Compute video URL from selected quality
const selectedSource = videoSources?.sources.find(s => s.quality === selectedQuality);
const videoUrl = selectedSource?.url || videoSources?.sources[0]?.url || '';
```

**2. Key Prop for Re-rendering:**
When resuming playback, use a key to force re-render:
```typescript
<VideoPlayer 
  key={shouldResume && resumeTime ? `resume-${resumeTime}` : videoUrl}
  url={videoUrl} 
  initialTime={shouldResume && resumeTime ? resumeTime : undefined}
/>
```

**3. Loading State Management:**
```typescript
// Show loading spinner while fetching sources
{isLoadingSources ? (
  <LoadingSpinner />
) : videoUrl && videoSources ? (
  <VideoPlayer url={videoUrl} />
) : (
  <ErrorComponent />
)}
```

## Common Issues and Solutions

### Issue: "Failed to load video" Error
**Possible Causes:**
1. CORS issues (check Electron webSecurity settings)
2. Invalid HLS stream URL
3. Network connectivity problems
4. Stream expired or unavailable

**Debugging:**
- Check console for detailed error logs
- Verify URL is valid and accessible
- Check network tab for failed requests
- Verify webSecurity is disabled in Electron dev mode

### Issue: Video doesn't seek to resume position
**Solution:**
- Ensure `initialTime` prop is passed correctly
- Check that `hasSeeked` state is being reset when URL changes
- Verify `handleReady` callback is being called
- The dual seek approach (handleReady + useEffect) should handle most cases

### Issue: React Hooks violation errors
**Solution:**
- Ensure ALL hooks are called before ANY conditional returns
- Use ESLint plugin `eslint-plugin-react-hooks` to catch violations
- Review hook order if adding new hooks

### Issue: HLS streams not loading
**Solution:**
- Verify `forceHLS: true` is set in config
- Check that URL contains `.m3u8` extension
- Verify HLS.js is properly loaded (check network tab)
- Check CORS headers if loading from external domains

## Testing Checklist

Before considering VideoPlayer stable, verify:

- [ ] HLS streams (`.m3u8`) load and play correctly
- [ ] Resume functionality seeks to correct position
- [ ] Error messages display correctly for various failure modes
- [ ] Quality switching works without breaking playback
- [ ] Player handles URL changes correctly
- [ ] No React Hooks violations in console
- [ ] Progress tracking updates correctly
- [ ] Player controls work (play, pause, volume, seek)

## Maintenance Guidelines

### When Modifying VideoPlayer:

1. **Always test with HLS streams** - This is the primary use case
2. **Maintain hook order** - Never add hooks after conditional returns
3. **Preserve error handling** - Keep detailed logging and user-friendly messages
4. **Test resume functionality** - Verify seeking still works after changes
5. **Check Electron compatibility** - Ensure changes work with Electron's security model

### When Adding Features:

- Consider if the feature requires new hooks (must be before returns)
- Test with both working and failing video sources
- Ensure error states are handled gracefully
- Update this documentation if configuration changes

## Related Files

- `src/app/components/video/VideoPlayer/VideoPlayer.tsx` - Main component
- `src/app/components/video/VideoPlayer/VideoPlayer.css` - Styling
- `src/app/features/watch/WatchPage.tsx` - Integration point
- `src/core/services/WatchHistoryService.ts` - Resume position storage
- `electron/main/window.ts` - Electron webSecurity configuration

## Last Verified
- Date: Current stable state
- React: 18+
- react-player: Latest
- Electron: With webSecurity disabled in dev mode
- Tested Providers: HiAnime, AnimeUnity (via Consumet API)

