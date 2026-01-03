# Streaming API Testing Documentation

## Overview

This document tracks all streaming API testing attempts, results, and findings to avoid redundant testing and identify viable alternatives to Cinetaro.

**Last Updated**: December 22, 2024

---

## Tested APIs

### 1. Cinetaro API ❌ (NOT WORKING)

**Base URL**: `https://api.cinetaro.buzz`

**URL Format**: `https://api.cinetaro.buzz/anime/{AniListID}/{Season}/{Episode}/{Type}`

**Example**: `https://api.cinetaro.buzz/anime/21/1/1/sub`

#### Test Results

**Initial Testing** (December 2024):
- ✅ Embed page loads successfully (200 OK)
- ✅ AniList metadata fetch works (200 OK)
- ✅ Poster/title display works
- ❌ **Video source API fails**: `https://apicinetaro.falex43350.workers.dev/Anime/anisub.php?action=stream&id=21&episode=1&type=sub`
- ❌ **Error**: 403 Forbidden on Workers endpoint

#### Issues Found

1. **Video Source Endpoint Blocked**:
   - Endpoint: `https://apicinetaro.falex43350.workers.dev/Anime/anisub.php`
   - Status: 403 Forbidden
   - Impact: Embed page loads but cannot fetch actual video sources
   - Result: Stuck on "fetching servers" indefinitely

2. **Root Cause**:
   - Cinetaro's embed page loads successfully
   - JavaScript tries to fetch video sources from Cloudflare Workers endpoint
   - Workers endpoint blocks all requests (403 Forbidden)
   - This is a Cinetaro service limitation, not our code issue

#### Test Evidence

- HAR file analysis shows embed page loads (200 OK)
- Network tab shows Workers endpoint returns 403
- Direct browser test confirms 403 Forbidden
- Affects all anime and episodes tested (ONE PIECE, Demon Slayer, etc.)

#### Status

**NOT VIABLE** - Video source API is blocked. Cannot retrieve actual streaming URLs.

---

### 2. AnimeAPI.skin ❌ (SERVICE DOWN)

**Base URL**: `https://animeapi.skin`

**Documented Endpoints**:
- `GET /trending` - Trending anime
- `GET /new?page={number}` - New anime by page
- `GET /search?q={keyword}&page={number}` - Search anime
- `GET /episodes?title={title}` - Episodes list
- `GET /api/search?q={query}` - Alternative search endpoint
- `GET /embed/{animeId}/{episode}` - Embed URLs

#### Test Results

**Basic Functionality Test** (December 22, 2024):
- ❌ All endpoints return "socket hang up" errors
- ❌ Root domain returns HTML redirect page
- ❌ No endpoints accessible

**Endpoints Tested**:
1. `https://animeapi.skin/api/search?q=Naruto` - ❌ Socket hang up
2. `https://animeapi.skin/trending` - ❌ Socket hang up
3. `https://animeapi.skin/new?page=1` - ❌ Socket hang up
4. `https://animeapi.skin/search?q=Naruto&page=1` - ❌ Socket hang up
5. `https://animeapi.skin/episodes?title=Naruto` - ❌ Socket hang up
6. `https://animeapi.skin/` - ❌ Returns HTML redirect page

#### Issues Found

1. **Service Completely Down**:
   - All HTTPS requests fail with "socket hang up"
   - Domain appears to be parked or redirecting
   - No endpoints accessible

2. **Additional Concerns** (from research):
   - May require API key (free tier: 50 calls/day)
   - Embed links only work when embedded on approved websites
   - Service reliability unknown

#### Status

**NOT VIABLE** - Service is completely down. All endpoints inaccessible.

---

## Research Findings

### Alternative APIs Researched (Not Tested)

#### 1. HiAnime API
- **Status**: Not tested
- **Notes**: Multiple GitHub implementations available, may require library integration
- **Consideration**: Could be tested if other options fail

#### 2. Anipaca
- **Status**: Not tested
- **Notes**: Uses HiAnimeAPI, open-source project
- **Consideration**: Could be tested if other options fail

#### 3. Consumet API
- **Status**: Previously attempted, didn't work
- **Notes**: Requires self-hosting, setup was problematic
- **Status**: Not viable (self-hosting requirement)

#### 4. Anime Scraper by Rawkush
- **Status**: Not tested
- **Notes**: Archived May 2022, read-only repository
- **Status**: Likely outdated

#### 5. Anime-API by Nekidev
- **Status**: Not tested
- **Notes**: Metadata only, no streaming URLs
- **Status**: Not suitable (metadata only)

#### 6. AnimeAPI by nattadasu
- **Status**: Not tested
- **Notes**: Relation mapping only, no streaming
- **Status**: Not suitable (no streaming)

---

## Current Status Summary

| API | Status | Issue | Viable? |
|-----|--------|-------|---------|
| **Cinetaro** | ❌ Blocked | 403 Forbidden on video source endpoint | No |
| **AnimeAPI.skin** | ❌ Down | All endpoints return socket hang up | No |
| **Consumet** | ❌ Not viable | Requires self-hosting | No |
| **HiAnime** | ⚠️ Not tested | May require library integration | Unknown |
| **Anipaca** | ⚠️ Not tested | Uses HiAnimeAPI | Unknown |

---

## Key Learnings

1. **Free Streaming APIs Are Unreliable**:
   - Services go down frequently
   - Endpoints get blocked or restricted
   - No guarantees of availability

2. **Embed-Only Services Have Limitations**:
   - Cinetaro embed page loads but video sources are blocked
   - AnimeAPI.skin embed links require approved websites
   - Direct video URLs are preferred but rare

3. **Self-Hosting Requirements**:
   - Many APIs require self-hosting (Consumet, etc.)
   - This adds complexity and maintenance burden
   - Not suitable for "100% free, no self-hosting" requirement

4. **AniList ID Integration**:
   - Cinetaro uses AniList IDs directly (perfect match)
   - Other APIs may require title matching
   - Title matching is error-prone

---

## Recommendations

### Short Term

1. **Document Cinetaro Limitation**:
   - Add clear error messages when video sources fail
   - Explain that this is a Cinetaro service issue
   - Provide user-friendly messaging

2. **Improve Error Handling**:
   - Better detection of embed loading failures
   - Clear messaging about video source unavailability
   - Graceful degradation

3. **Make Streaming Service Configurable**:
   - Abstract streaming service interface
   - Easy to swap providers when alternatives are found
   - Support multiple providers simultaneously

### Long Term

1. **Continue Research**:
   - Monitor for new free streaming APIs
   - Test HiAnime/Anipaca if needed
   - Keep documentation updated

2. **Consider Hybrid Approach**:
   - Use AniList for metadata (working well)
   - Keep streaming service pluggable
   - Support multiple streaming sources when available

3. **User Communication**:
   - Be transparent about limitations
   - Provide clear error messages
   - Document known issues

---

## Test Files Created

1. `tests/integration/api/test-cinetaro-api.js` - Basic Cinetaro functionality test
2. `tests/integration/api/test-cinetaro-rate-limit.js` - Cinetaro rate limit discovery
3. `tests/integration/api/test-animeapi-skin-basic.js` - Basic AnimeAPI.skin test
4. `tests/integration/api/test-animeapi-skin-rate-limit.js` - AnimeAPI.skin rate limit test
5. `tests/integration/api/test-animeapi-direct.js` - Direct AnimeAPI.skin endpoint testing
6. `tests/integration/api/test-animeapi-endpoints.js` - Documentation endpoint testing

---

## Next Steps

1. ✅ Document all testing attempts (this file)
2. ⏳ Improve error handling for Cinetaro failures
3. ⏳ Make streaming service configurable
4. ⏳ Continue monitoring for new alternatives
5. ⏳ Test HiAnime/Anipaca if needed

---

## Notes

- All tests conducted in December 2024
- Cinetaro was working initially (embed page loads) but video source API is blocked
- AnimeAPI.skin appears to be completely down
- Free streaming APIs are inherently unreliable
- AniList integration for metadata is working perfectly

---

## Grep Keywords

- `Cinetaro` - Cinetaro API references
- `AnimeAPI.skin` - AnimeAPI.skin references
- `403 Forbidden` - Cinetaro video source blocking
- `socket hang up` - AnimeAPI.skin connection failures
- `streaming API` - General streaming API references
- `video source` - Video source endpoint issues

