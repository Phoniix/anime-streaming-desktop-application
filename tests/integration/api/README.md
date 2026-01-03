# API Integration Tests

This directory contains integration tests for external APIs used by the application.

## Purpose

These tests verify:
- API availability and functionality
- Rate limits and performance
- Response formats and data structures
- Integration compatibility

## Test Files

### Cinetaro API Tests

- **`test-cinetaro-api.js`** - Basic functionality and performance test
  - Tests: Response times, success rates, error handling
  - Usage: `node tests/integration/api/test-cinetaro-api.js`

- **`test-cinetaro-rate-limit.js`** - Rate limit discovery test
  - Tests: Maximum safe request rate
  - Usage: `node tests/integration/api/test-cinetaro-rate-limit.js`

## Running Tests

### Individual Tests

```bash
# Basic Cinetaro API test
node tests/integration/api/test-cinetaro-api.js

# Rate limit discovery
node tests/integration/api/test-cinetaro-rate-limit.js
```

### All API Tests

```bash
# Run all API integration tests
npm run test:api
```

## When to Run

- **Before major releases** - Verify APIs still work
- **When experiencing issues** - Debug API problems
- **After API changes** - Verify compatibility
- **Periodically** - Monitor API health

## Test Results

Test results and documentation are stored in:
- `docs/CINETARO_API_TEST_RESULTS.md` - Cinetaro API test results
- `docs/ANILIST_API.md` - AniList API documentation
- `docs/STREAMING_API_RESEARCH.md` - Streaming API research

## Adding New Tests

When adding tests for new APIs:

1. Create test file: `test-{api-name}-{purpose}.js`
2. Follow existing test patterns
3. Document in this README
4. Add to `package.json` scripts if needed

## Notes

- These are **integration tests**, not unit tests
- They make **real API calls** (not mocked)
- They may take time to run (rate limiting)
- Some tests may fail if APIs are down (expected)

