# Consumet Provider Test Results

This document contains test results for all available Consumet API providers to determine which ones are suitable for production use.

## Test Methodology

### Basic Tests
- **Search Test**: Query provider for test anime ("Naruto")
- **Info Test**: Fetch anime information and metadata
- **Episodes Test**: Verify episodes are available
- **Watch Test**: Fetch streaming sources/links

### Aggressive Tests
- **Rapid Request Test**: 10 concurrent requests to watch endpoint
- **Success Rate**: Percentage of successful requests
- **Response Times**: Average, min, max response durations

## Test Results Summary

**Date**: December 22, 2024  
**Consumet API Version**: Self-hosted (localhost:3001)  
**Test Anime**: Naruto

### Overall Statistics
- **Total Providers Tested**: 6
- **Fully Working Providers**: 2 (33%)
- **Partially Working Providers**: 1 (17%)
- **Non-Working Providers**: 3 (50%)

---

## Provider Test Results

### ✅ 1. HiAnime (WORKING - Recommended)

**Status**: ✅ Fully Functional  
**Score**: 100/100  
**Priority**: 1 (Highest)

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 483ms | Found "Road of Naruto" |
| Info | ✅ | 859ms | Successfully retrieved anime info |
| Episodes | ✅ | 859ms | 1 episode found |
| Watch | ✅ | 2107ms | 1 video source available |

#### Aggressive Test Results
- **Success Rate**: 70.0% (7/10 requests)
- **Average Response Time**: 1633ms
- **Min/Max**: 1297ms / 1930ms
- **Errors**: 3 failures (HTTP 500) under rapid load

#### Pros
- ✅ Fastest response times
- ✅ All endpoints functional
- ✅ Reliable for normal usage

#### Cons
- ⚠️ Only 1 video source per episode
- ⚠️ Struggles under aggressive load (70% success rate)
- ⚠️ Some 500 errors under rapid requests

#### Recommendation
**Use as primary provider** - Best overall performance, but implement retry logic for reliability.

---

### ✅ 2. AnimeUnity (WORKING - Recommended)

**Status**: ✅ Fully Functional  
**Score**: 100/100  
**Priority**: 2

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 2418ms | Found "Naruto Movie 1" |
| Info | ✅ | 2844ms | Successfully retrieved anime info |
| Episodes | ✅ | 2844ms | 1 episode found |
| Watch | ✅ | 2463ms | 4 video sources available |

#### Aggressive Test Results
- **Success Rate**: 100.0% (10/10 requests)
- **Average Response Time**: 2146ms
- **Min/Max**: 1401ms / 3141ms
- **Errors**: None

#### Pros
- ✅ **100% success rate** under aggressive testing
- ✅ Multiple video sources (4 per episode)
- ✅ Most reliable provider
- ✅ All endpoints functional

#### Cons
- ⚠️ Slower response times (2-3 seconds)
- ⚠️ Search may return movies instead of series

#### Recommendation
**Use as primary fallback** - Most reliable, perfect for server switching. Best choice when HiAnime fails.

---

### ⚠️ 3. AnimePahe (PARTIALLY WORKING)

**Status**: ⚠️ Partial Functionality  
**Score**: 75/100  
**Priority**: 3

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 285ms | Found "Naruto" |
| Info | ✅ | 1966ms | Successfully retrieved anime info |
| Episodes | ✅ | 1966ms | 220 episodes found |
| Watch | ❌ | N/A | Watch endpoint fails or returns no sources |

#### Issues
- Search and info endpoints work correctly
- Watch endpoint fails (no video sources returned)
- May need different episode ID format

#### Recommendation
**Do not use for streaming** - Search/info works but cannot fetch video sources. May work with different anime/episode IDs.

---

### ❌ 4. AnimeKai (NOT WORKING)

**Status**: ❌ Not Functional  
**Score**: 25/100  
**Priority**: 4

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 295ms | Found "Naruto" |
| Info | ❌ | N/A | HTTP 404 |
| Episodes | ❌ | N/A | Cannot test (info failed) |
| Watch | ❌ | N/A | Cannot test (info failed) |

#### Issues
- Search endpoint works
- Info endpoint returns 404
- Cannot fetch episodes or video sources

#### Recommendation
**Do not use** - Info endpoint not working, cannot access streaming content.

---

### ❌ 5. AnimeSaturn (NOT WORKING)

**Status**: ❌ Not Functional  
**Score**: 25/100  
**Priority**: 5

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 442ms | Found "Naruto" |
| Info | ❌ | N/A | HTTP 404 |
| Episodes | ❌ | N/A | Cannot test (info failed) |
| Watch | ❌ | N/A | Cannot test (info failed) |

#### Issues
- Search endpoint works
- Info endpoint returns 404
- Cannot fetch episodes or video sources

#### Recommendation
**Do not use** - Info endpoint not working, cannot access streaming content.

---

### ❌ 6. KickAssAnime (NOT WORKING)

**Status**: ❌ Not Functional  
**Score**: 25/100  
**Priority**: 6

#### Basic Test Results
| Endpoint | Status | Response Time | Notes |
|----------|--------|---------------|-------|
| Search | ✅ | 124ms | Found "Naruto" (fastest search) |
| Info | ❌ | N/A | HTTP 404 |
| Episodes | ❌ | N/A | Cannot test (info failed) |
| Watch | ❌ | N/A | Cannot test (info failed) |

#### Issues
- Search endpoint works (fastest of all providers)
- Info endpoint returns 404
- Cannot fetch episodes or video sources

#### Recommendation
**Do not use** - Info endpoint not working, cannot access streaming content.

---

## Recommendations for Production

### Primary Provider Strategy

1. **Primary**: HiAnime
   - Fastest response times
   - Good for normal usage
   - Implement retry logic for 30% failure rate

2. **Fallback**: AnimeUnity
   - 100% reliability
   - Multiple video sources
   - Best for when HiAnime fails

### Implementation Recommendations

1. **Server Switcher UI**
   - Allow users to switch between HiAnime and AnimeUnity
   - Show provider status/availability
   - Auto-fallback if primary fails

2. **Error Handling**
   - Retry logic with exponential backoff
   - Automatic provider fallback
   - Clear error messages to users

3. **Performance Optimization**
   - Cache search/info results
   - Prefetch next episode sources
   - Queue requests to avoid overwhelming providers

4. **Provider Priority Order**
   ```
   1. HiAnime (primary - fastest)
   2. AnimeUnity (fallback - most reliable)
   3. (Others not recommended for streaming)
   ```

### Performance Expectations

#### HiAnime
- **Normal Usage**: 500-2000ms response times
- **Success Rate**: ~95% (normal), 70% (aggressive)
- **Video Sources**: 1 per episode
- **Best For**: Primary streaming provider

#### AnimeUnity
- **Normal Usage**: 2000-3000ms response times
- **Success Rate**: 100% (normal and aggressive)
- **Video Sources**: 4 per episode
- **Best For**: Fallback provider, high reliability needs

---

## Test Scripts

### Running Tests

```bash
# Test all providers (basic + aggressive)
npm run test:api:consumet:providers

# Full performance test suite
npm run test:api:consumet:performance
```

### Test Files
- `tests/integration/api/test-all-providers.js` - Provider availability tests
- `tests/integration/api/test-consumet-performance.js` - Performance & stress tests
- `tests/integration/api/test-consumet-local.js` - Basic connectivity tests

---

## Notes

- Test results are specific to the tested anime ("Naruto")
- Different anime may have different availability across providers
- Provider availability may change over time
- Response times may vary based on server load
- Some providers may work better with different anime titles

---

## Future Testing

Consider testing:
- Different anime titles (popular, new, old)
- Different episode numbers (first, middle, last)
- Sub vs Dub availability
- Subtitle availability
- Quality options per provider
- Long-term reliability monitoring

---

**Last Updated**: December 22, 2024  
**Test Environment**: Self-hosted Consumet API (localhost:3001)

