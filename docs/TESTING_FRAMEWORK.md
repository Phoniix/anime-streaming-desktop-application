# Testing Framework Overview

This document provides an overview of the multi-service testing framework for evaluating anime streaming services.

## Purpose

The testing framework allows you to:
- Evaluate multiple anime streaming services (Kuroji, Enime, AniAPI, etc.)
- Compare services side-by-side
- Test self-hosted media servers (Seanime, Aiko, Jellyfin)
- Make informed integration decisions based on test results

## Architecture

The framework consists of:

### Base Framework
- **ServiceTester** (`tests/integration/api/services/base/ServiceTester.js`): Abstract base class for all service tests
- **TestRunner** (`tests/integration/api/services/base/TestRunner.js`): Generic test execution framework
- **ResultFormatter** (`tests/integration/api/services/base/ResultFormatter.js`): Standardized result output

### Utilities
- **http-client.js**: Reusable HTTP request functionality
- **test-helpers.js**: Common test utilities (sleep, retry, stats calculation)
- **result-aggregator.js**: Aggregate and analyze test results

### Service Tests
Each service has its own test suite:
- Discovery tests: Basic connectivity and API structure
- Provider/Endpoint tests: Test all available providers or endpoints
- Performance tests: Response times, concurrent requests, stress tests

### Comparison Framework
- **test-service-comparison.js**: Runs all service tests and compares them
- **generate-comparison-report.js**: Generates markdown and JSON reports

## Test Types

### 1. Discovery Tests
**Purpose**: Verify service is available and understand its structure

**Tests**:
- Health check (root endpoint)
- API structure (available endpoints)
- Authentication requirements

**Duration**: 5-10 minutes per service

**Run**: `npm run test:api:{service}`

### 2. Provider/Endpoint Tests
**Purpose**: Test all available providers or endpoints

**Tests**:
- Search functionality for each provider
- Info retrieval for each provider
- Streaming URL retrieval
- Document working vs. non-working providers

**Duration**: 30-60 minutes per service

**Run**: `npm run test:api:{service}:providers` or `npm run test:api:{service}:endpoints`

### 3. Performance Tests
**Purpose**: Measure response times and reliability

**Tests**:
- Response time benchmarks (10 iterations per endpoint)
- Concurrent request handling (20 simultaneous)
- Rate limiting behavior
- Aggressive load test (50 rapid requests)

**Duration**: 1-2 hours per service

**Run**: `npm run test:api:{service}:performance`

### 4. Comparison Tests
**Purpose**: Compare all services side-by-side

**Tests**:
- Run all service tests in parallel
- Compare response times
- Compare success rates
- Compare provider availability
- Generate recommendations

**Duration**: Varies based on number of services

**Run**: `npm run test:api:comparison` or `npm run test:api:all-services`

## Available Services

### API Services
- **Kuroji API**: `npm run test:api:kuroji`
- **Enime API**: `npm run test:api:enime`
- **AniAPI**: `npm run test:api:aniapi`

### Self-Hosted Media Servers
- **Seanime**: `npm run test:api:seanime`
- **Aiko**: `npm run test:api:aiko`
- **Jellyfin**: `npm run test:api:jellyfin`

## Test Results

### Output Formats
- **Console**: Human-readable text output
- **JSON**: Machine-readable results (`docs/SERVICE_COMPARISON_RESULTS.json`)
- **Markdown**: Formatted report (`docs/SERVICE_COMPARISON_RESULTS.md`)

### Result Structure
```json
{
  "service": "Service Name",
  "timestamp": "ISO timestamp",
  "suites": {
    "discovery": { ... },
    "providers": { ... },
    "performance": { ... }
  },
  "summary": {
    "overall": {
      "score": 85,
      "recommendation": "HIGHLY_RECOMMENDED"
    }
  }
}
```

## Interpreting Results

### Success Rates
- **100%**: Perfect reliability
- **90-99%**: Excellent, minor retry logic recommended
- **70-89%**: Good, implement retry logic
- **50-69%**: Acceptable for fallback
- **<50%**: Not recommended

### Response Times
- **<500ms**: Excellent
- **500-1000ms**: Good
- **1000-2000ms**: Acceptable
- **2000-3000ms**: Slow but usable
- **>3000ms**: Consider as fallback only

### Overall Scores
- **80-100**: Highly Recommended
- **60-79**: Recommended
- **40-59**: Conditional
- **<40**: Not Recommended

## Child Process Management

Self-hosted services can be automatically started as child processes when Electron launches:

- Services are checked for availability
- Started automatically if available
- Stopped automatically when app closes
- Failures are handled gracefully (app continues)

### Service Managers
- `electron/utils/kurojiManager.ts`
- `electron/utils/enimeManager.ts`
- `electron/utils/seanimeManager.ts`
- `electron/utils/aikoManager.ts`

## Configuration

### Environment Variables
- `KUROJI_URL`: Override Kuroji API URL (default: `http://localhost:3002`)
- `ENIME_URL`: Override Enime API URL (default: `http://localhost:3003`)
- `ANIAPI_URL`: Override AniAPI URL (default: `https://api.aniapi.com`)
- `ANIAPI_KEY`: AniAPI API key (if required)
- `JELLYFIN_URL`: Override Jellyfin URL (default: `http://localhost:8096`)
- `JELLYFIN_API_KEY`: Jellyfin API key (required)

### Service Configs
Each service has a config file in `tests/integration/api/services/{service}/{service}-config.js`:
- Base URL
- Default port
- API endpoints
- Test configuration

## Best Practices

1. **Run discovery tests first** to verify services are available
2. **Test one service at a time** for detailed analysis
3. **Use comparison tests** for side-by-side evaluation
4. **Review generated reports** in `docs/SERVICE_COMPARISON_RESULTS.md`
5. **Update configs** as you discover actual API structures
6. **Handle failures gracefully** - services may not always be available

## Troubleshooting

### Service Not Available
- Check if service is running
- Verify port is correct
- Check service directory exists
- Review service logs

### Tests Failing
- Verify service is actually running
- Check API endpoints match expected structure
- Review error messages in test output
- Update service config if API structure differs

### Performance Issues
- Some services may be slower than others
- Consider response time requirements
- Use faster services as primary, slower as fallback

## Next Steps

1. Run discovery tests for all services
2. Review which services are available
3. Run provider/endpoint tests for available services
4. Run performance tests for working services
5. Run comparison test to see side-by-side results
6. Review recommendations in generated report
7. Make integration decisions based on results

## Related Documentation

- [SERVICE_TESTING_GUIDE.md](./SERVICE_TESTING_GUIDE.md) - How to add new services
- [SERVICE_COMPARISON_RESULTS.md](./SERVICE_COMPARISON_RESULTS.md) - Latest comparison results
- [CONSUMET_TESTING.md](./CONSUMET_TESTING.md) - Consumet-specific testing guide



