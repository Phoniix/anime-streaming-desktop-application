# Consumet API Testing Guide

This guide explains how to test Consumet API providers and interpret the results.

## Overview

Consumet API supports multiple anime streaming providers, each with different capabilities and reliability. Testing helps identify which providers work best for your use case.

## Available Test Suites

### 1. Provider Availability Tests

Tests all providers to see which ones are fully functional.

```bash
npm run test:api:consumet:providers
```

**What it tests:**
- Search functionality
- Info/metadata retrieval
- Episode listing
- Video source fetching

**Output:**
- List of working vs non-working providers
- Success rates for each endpoint
- Response times
- Aggressive load testing on working providers

**Use when:**
- Setting up Consumet for the first time
- After updating Consumet API
- Troubleshooting provider issues

---

### 2. Performance & Stress Tests

Comprehensive performance testing with multiple test scenarios.

```bash
npm run test:api:consumet:performance
```

**What it tests:**
- Basic functionality
- Response time performance (10 iterations per endpoint)
- Concurrent request handling (20 requests)
- Rate limiting behavior (10 req/sec for 10 seconds)
- Aggressive load testing (50 rapid requests)

**Output:**
- Detailed statistics (avg, median, min, max, percentiles)
- Success/failure rates
- Response time distributions
- Error analysis

**Use when:**
- Evaluating provider performance
- Determining if Consumet meets performance requirements
- Identifying bottlenecks

---

### 3. Basic Connectivity Tests

Quick connectivity and functionality check.

```bash
npm run test:api:consumet
```

**What it tests:**
- Root endpoint availability
- Search functionality
- Basic info/episode retrieval
- Streaming link availability

**Output:**
- Simple pass/fail results
- Basic response times
- Quick validation

**Use when:**
- Quick health check
- Verifying Consumet is running
- Basic troubleshooting

---

## Interpreting Results

### Success Rates

- **100%**: Perfect reliability, use with confidence
- **90-99%**: Excellent, minor retry logic recommended
- **70-89%**: Good, implement retry logic
- **50-69%**: Acceptable for fallback, needs retry logic
- **<50%**: Not recommended for production

### Response Times

- **<500ms**: Excellent
- **500-1000ms**: Good
- **1000-2000ms**: Acceptable
- **2000-3000ms**: Slow but usable
- **>3000ms**: Consider as fallback only

### Provider Scores

Each provider receives a score (0-100) based on:
- Search functionality: 25 points
- Info retrieval: 25 points
- Episode listing: 25 points
- Video source fetching: 25 points

**Scoring:**
- **100/100**: Fully functional, all endpoints work
- **75/100**: Partially functional, some endpoints work
- **50/100**: Limited functionality
- **<50/100**: Not recommended

---

## Test Results Documentation

See [CONSUMET_PROVIDER_TEST_RESULTS.md](./CONSUMET_PROVIDER_TEST_RESULTS.md) for detailed test results and provider recommendations.

### Quick Reference

**Recommended Providers:**
1. **HiAnime**: Fastest (500-2000ms), 70% aggressive success rate
2. **AnimeUnity**: Most reliable (100% success), slower (2000-3000ms)

**Not Recommended:**
- AnimePahe: Watch endpoint fails
- AnimeKai: Info endpoint returns 404
- AnimeSaturn: Info endpoint returns 404
- KickAssAnime: Info endpoint returns 404

---

## Running Custom Tests

### Test Specific Provider

Modify the test scripts to focus on specific providers:

```javascript
// In test-all-providers.js
const PROVIDERS = [
  { id: 'hianime', route: 'hianime', infoFormat: 'query' },
  // Only test hianime
];
```

### Test Different Anime

Change the test anime:

```javascript
const TEST_ANIME = 'One Piece'; // Instead of 'Naruto'
```

### Adjust Test Parameters

Modify test configuration:

```javascript
const CONFIG = {
  performanceTests: {
    iterations: 20, // More iterations for better statistics
    timeout: 60000, // Longer timeout
  },
  stressTests: {
    concurrentRequests: 50, // More concurrent requests
    batches: 10, // More batches
  },
};
```

---

## Troubleshooting

### All Providers Failing

**Possible causes:**
- Consumet API not running
- Wrong base URL
- Network connectivity issues
- Consumet API version incompatibility

**Solutions:**
1. Check if Consumet is running: `curl http://localhost:3001/`
2. Verify base URL in test scripts
3. Check Consumet API logs for errors
4. Verify Consumet API version

### Specific Provider Failing

**Possible causes:**
- Provider website structure changed
- Provider blocking requests
- Episode ID format mismatch
- Provider-specific issues

**Solutions:**
1. Check if provider website is accessible
2. Test with different anime/episodes
3. Review Consumet API provider-specific logs
4. Check Consumet GitHub issues for provider problems

### Slow Response Times

**Possible causes:**
- High server load
- Network latency
- Provider website slow
- Consumet API caching disabled

**Solutions:**
1. Test at different times (avoid peak hours)
2. Enable Redis caching in Consumet
3. Consider faster providers
4. Implement client-side caching

---

## Best Practices

1. **Regular Testing**: Run provider tests periodically to catch issues early
2. **Monitor Changes**: Provider availability can change over time
3. **Use Multiple Providers**: Implement fallback logic
4. **Cache Results**: Cache search/info results to reduce API calls
5. **Error Handling**: Implement retry logic for failed requests
6. **User Feedback**: Show provider status in UI
7. **Performance Monitoring**: Track response times in production

---

## Test Environment

- **Consumet API**: Self-hosted (localhost:3001)
- **Test Date**: December 22, 2024
- **Test Anime**: Naruto
- **Environment**: Development/Testing

---

## Related Documentation

- [CONSUMET_SETUP.md](./CONSUMET_SETUP.md) - Setup instructions
- [CONSUMET_ELECTRON_INTEGRATION.md](./CONSUMET_ELECTRON_INTEGRATION.md) - Electron integration
- [CONSUMET_PROVIDER_TEST_RESULTS.md](./CONSUMET_PROVIDER_TEST_RESULTS.md) - Detailed test results

