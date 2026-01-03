# AniList + Cinetaro Integration Summary

## ⚠️ UPDATE: Cinetaro Video Source API Blocked (December 2024)

**Status**: ❌ **Cinetaro video source endpoint is blocked** (403 Forbidden)

While the integration code is working correctly, Cinetaro's video source API endpoint is blocking requests:
- Embed page loads successfully ✅
- AniList metadata fetch works ✅
- Video source API returns 403 Forbidden ❌
- Result: Videos cannot load, stuck on "fetching servers"

**See `STREAMING_API_TESTING.md` for complete testing documentation and alternatives.**

---

## Overview

Successfully integrated AniList API (metadata) and Cinetaro API (streaming) to replace Jikan API.

**Note**: Integration code is functional, but Cinetaro service limitation prevents video playback.

## Changes Made

### 1. New Files Created

#### GraphQL Client
- **`src/core/api/graphqlClient.ts`**
  - GraphQL client for AniList API
  - Handles POST requests to `https://graphql.anilist.co`
  - Error handling and response parsing

#### GraphQL Queries
- **`src/core/api/queries/anilistQueries.ts`**
  - All AniList GraphQL queries
  - Queries for: trending, popular, search, get by ID, list

#### Streaming Service
- **`src/core/api/services/StreamingService.ts`**
  - Cinetaro API integration
  - Generates streaming URLs using AniList IDs
  - Supports sub/dub options

### 2. Updated Files

#### AnimeService
- **`src/core/api/services/AnimeService.ts`**
  - ✅ Switched from Jikan REST API to AniList GraphQL
  - ✅ Updated data transformation for AniList format
  - ✅ All methods updated: `getTrending()`, `getPopular()`, `getById()`, `search()`, `getList()`

#### EpisodeService
- **`src/core/api/services/EpisodeService.ts`**
  - ✅ Generates episodes from AniList data (AniList doesn't provide episode-by-episode data)
  - ✅ Integrates Cinetaro for streaming URLs
  - ✅ Creates episodes with proper streaming sources

#### VideoPlayer
- **`src/app/components/video/VideoPlayer/VideoPlayer.tsx`**
  - ✅ Added iframe support for Cinetaro embed URLs
  - ✅ Detects embed URLs and uses iframe instead of ReactPlayer
  - ✅ Maintains ReactPlayer for direct video URLs

#### WatchPage
- **`src/app/features/watch/WatchPage.tsx`**
  - ✅ Updated to handle flexible episode ID formats
  - ✅ Works with generated episode IDs

#### Configuration
- **`vite.config.ts`**
  - ✅ Removed Jikan proxy (no longer needed)
  - ✅ AniList and Cinetaro are CORS-friendly

- **`src/core/api/endpoints.ts`**
  - ✅ Marked as legacy (kept for reference)
  - ✅ All new code uses GraphQL queries

### 3. Data Flow

```
User Action
    ↓
AnimeService (AniList GraphQL)
    ↓
Anime Metadata (id, title, episodes, etc.)
    ↓
EpisodeService
    ↓
Generate Episodes + Cinetaro Streaming URLs
    ↓
VideoPlayer (iframe for Cinetaro embeds)
    ↓
Video Playback
```

## API Integration Details

### AniList API
- **Endpoint**: `https://graphql.anilist.co`
- **Method**: POST (GraphQL)
- **Rate Limit**: 90 requests/minute
- **Authentication**: Not required
- **Provides**: Anime metadata (title, description, images, genres, episodes count, etc.)

### Cinetaro API
- **Endpoint**: `https://api.cinetaro.buzz`
- **Method**: GET (URL-based)
- **Rate Limit**: 40+ requests/second (tested)
- **Authentication**: Not required
- **Provides**: Streaming embed URLs
- **URL Format**: `/anime/{anilistId}/{season}/{episode}/{type}`

## Key Features

### ✅ Direct AniList ID Integration
- Cinetaro uses AniList IDs directly
- No title matching required
- Seamless integration

### ✅ Episode Generation
- AniList provides total episode count
- Episodes generated automatically
- Each episode gets Cinetaro streaming URL

### ✅ Embed Support
- VideoPlayer detects Cinetaro URLs
- Uses iframe for embed pages
- Maintains ReactPlayer for direct videos

## Testing

### Manual Testing Steps

1. **Test Home Page**
   ```bash
   npm run dev
   # Navigate to http://localhost:3000
   # Should see trending and popular anime from AniList
   ```

2. **Test Search**
   ```bash
   # Navigate to /search
   # Search for an anime
   # Should return results from AniList
   ```

3. **Test Watch Page**
   ```bash
   # Click on an anime card
   # Should navigate to /watch/{animeId}
   # Should load episodes with Cinetaro streaming URLs
   # Should play video in iframe
   ```

4. **Test Episode Navigation**
   ```bash
   # On watch page, click different episode numbers
   # Should switch episodes and update video URL
   ```

## Known Limitations

1. **Episode Metadata**
   - AniList doesn't provide individual episode titles/thumbnails
   - Episodes are generated as "Episode 1", "Episode 2", etc.
   - No episode-specific thumbnails

2. **Video Player**
   - Cinetaro returns HTML embed pages
   - Uses iframe instead of direct video player
   - Some player controls may be limited

3. **Rate Limiting**
   - AniList: 90 req/min (implemented)
   - Cinetaro: 40+ req/sec (tested, no issues)

## Migration Notes

### Removed
- ❌ Jikan API integration
- ❌ Jikan proxy in vite.config.ts
- ❌ Jikan-specific data transformation

### Added
- ✅ AniList GraphQL client
- ✅ Cinetaro streaming service
- ✅ GraphQL query definitions
- ✅ Embed URL detection in VideoPlayer

## Files to Review

- `src/core/api/graphqlClient.ts` - GraphQL client
- `src/core/api/queries/anilistQueries.ts` - GraphQL queries
- `src/core/api/services/AnimeService.ts` - Updated service
- `src/core/api/services/EpisodeService.ts` - Updated service
- `src/core/api/services/StreamingService.ts` - New service
- `src/app/components/video/VideoPlayer/VideoPlayer.tsx` - Updated player

## Next Steps

1. ✅ Integration complete
2. ⏭️ Test in browser
3. ⏭️ Monitor API performance
4. ⏭️ Add error handling improvements if needed
5. ⏭️ Consider caching strategies

## References

- [AniList API Documentation](docs/ANILIST_API.md)
- [Cinetaro Test Results](docs/CINETARO_API_TEST_RESULTS.md)
- [Streaming API Research](docs/STREAMING_API_RESEARCH.md)

