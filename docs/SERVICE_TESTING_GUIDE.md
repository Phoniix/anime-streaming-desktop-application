# Service Testing Guide

This guide explains how to add new services to the testing framework.

## Overview

Adding a new service involves:
1. Creating service configuration
2. Creating service tester class
3. Creating test files (discovery, providers, performance)
4. Adding npm scripts
5. (Optional) Creating child process manager

## Step-by-Step Guide

### Step 1: Create Service Directory

Create a directory for your service:
```
tests/integration/api/services/{service-name}/
```

Example: `tests/integration/api/services/kuroji/`

### Step 2: Create Service Configuration

Create `{service-name}-config.js`:

```javascript
export const SERVICE_CONFIG = {
  serviceName: 'Service Name',
  baseUrl: process.env.SERVICE_URL || 'http://localhost:PORT',
  port: PORT,
  defaultTimeout: 15000,
  
  endpoints: {
    root: '/',
    search: '/api/search',    // Update based on actual API
    info: '/api/info',        // Update based on actual API
    watch: '/api/watch',      // Update based on actual API
  },
  
  providers: [], // Will be populated during discovery
  
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};
```

### Step 3: Create Service Tester Class

Create `test-{service-name}-discovery.js`:

```javascript
import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { SERVICE_CONFIG } from './service-config.js';

class ServiceTester extends ServiceTester {
  constructor() {
    super(SERVICE_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    // Implement based on actual API structure
    return `/api/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/info/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/watch/${encodeURIComponent(episodeId)}`;
  }

  // Override parsing methods if API structure differs
  parseSearchResults(data) {
    // Default implementation works for most cases
    return super.parseSearchResults(data);
  }
}

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Service Name Discovery Tests                            ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${SERVICE_CONFIG.baseUrl}`);
  console.log('');

  const tester = new ServiceTester();
  const runner = new TestRunner(tester);

  try {
    await runner.runDiscoverySuite();
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));
    return results;
  } catch (error) {
    console.error('❌ Discovery tests failed:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runDiscoveryTests().catch(console.error);
}

export { runDiscoveryTests, ServiceTester };
```

### Step 4: Create Provider/Endpoint Tests

For API services with multiple providers, create `test-{service-name}-providers.js`:

```javascript
import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { SERVICE_CONFIG } from './service-config.js';
import { TEST_ANIME } from '../../utils/test-helpers.js';

class ServiceTester extends ServiceTester {
  constructor() {
    super(SERVICE_CONFIG);
  }

  // Same methods as discovery test
  getSearchUrl(query, provider = null) {
    if (provider) {
      return `/api/${provider.id}/search?q=${encodeURIComponent(query)}`;
    }
    return `/api/search?q=${encodeURIComponent(query)}`;
  }

  // ... other methods
}

async function runProviderTests() {
  const tester = new ServiceTester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Service is not available');
    process.exit(1);
  }

  // List of providers to test
  const providers = [
    { id: 'provider1', name: 'Provider 1' },
    { id: 'provider2', name: 'Provider 2' },
  ];

  try {
    await runner.runProviderSuite(providers);
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));
    return results;
  } catch (error) {
    console.error('❌ Provider tests failed:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runProviderTests().catch(console.error);
}

export { runProviderTests, ServiceTester };
```

For services without providers (like AniAPI), create `test-{service-name}-endpoints.js` instead.

### Step 5: Create Performance Tests

Create `test-{service-name}-performance.js`:

```javascript
import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { SERVICE_CONFIG } from './service-config.js';

class ServiceTester extends ServiceTester {
  // Same implementation as discovery test
}

const PERFORMANCE_CONFIG = {
  iterations: 10,
  concurrentRequests: 20,
  rateLimitRequests: 100,
  rateLimitDuration: 10,
  aggressiveRequests: 50,
};

async function runPerformanceTests() {
  const tester = new ServiceTester();
  const runner = new TestRunner(tester);

  // Run basic tests first
  await runner.runDiscoverySuite();
  await tester.testSearch();
  await tester.testInfo();
  await tester.testStreaming();

  const searchResult = tester.results.tests.search;
  if (!searchResult || !searchResult.success) {
    console.log('❌ Cannot run performance tests - search test must pass first');
    process.exit(1);
  }

  try {
    await runner.runPerformanceSuite(PERFORMANCE_CONFIG);
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));
    return results;
  } catch (error) {
    console.error('❌ Performance tests failed:', error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runPerformanceTests().catch(console.error);
}

export { runPerformanceTests, ServiceTester };
```

### Step 6: Add npm Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "test:api:servicename": "node tests/integration/api/services/servicename/test-servicename-discovery.js",
    "test:api:servicename:providers": "node tests/integration/api/services/servicename/test-servicename-providers.js",
    "test:api:servicename:performance": "node tests/integration/api/services/servicename/test-servicename-performance.js"
  }
}
```

### Step 7: Update Comparison Test

Add your service to `tests/integration/api/comparison/test-service-comparison.js`:

```javascript
import { runDiscoveryTests as runServiceDiscovery } from '../services/servicename/test-servicename-discovery.js';
import { runProviderTests as runServiceProviders } from '../services/servicename/test-servicename-providers.js';

const SERVICES = [
  // ... existing services
  {
    id: 'servicename',
    name: 'Service Name',
    discovery: runServiceDiscovery,
    providers: runServiceProviders,
    performance: null, // Can add later
  },
];
```

### Step 8: (Optional) Create Child Process Manager

If the service should run as a child process, create `electron/utils/{service}Manager.ts`:

```typescript
import { spawn, ChildProcess } from 'child_process';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { isDev } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, '../../..');
const SERVICE_DIR = join(PROJECT_ROOT, '../service-api');

let serviceProcess: ChildProcess | null = null;
const SERVICE_PORT = PORT;
const SERVICE_URL = `http://localhost:${SERVICE_PORT}`;

export function isServiceAvailable(): boolean {
    try {
        return existsSync(SERVICE_DIR) && existsSync(join(SERVICE_DIR, 'package.json'));
    } catch {
        return false;
    }
}

export async function isServiceRunning(): Promise<boolean> {
    try {
        const http = await import('http');
        return new Promise((resolve) => {
            const req = http.get(`${SERVICE_URL}/`, { timeout: 2000 }, (res) => {
                resolve(res.statusCode === 200);
            });
            req.on('error', () => resolve(false));
            req.on('timeout', () => {
                req.destroy();
                resolve(false);
            });
        });
    } catch {
        return false;
    }
}

export async function startService(): Promise<boolean> {
    if (await isServiceRunning()) {
        console.log('[Service] Already running on', SERVICE_URL);
        return true;
    }

    if (!isServiceAvailable()) {
        console.warn('[Service] Directory not found at:', SERVICE_DIR);
        return false;
    }

    console.log('[Service] Starting Service from:', SERVICE_DIR);
    console.log('[Service] Will be available at:', SERVICE_URL);

    try {
        serviceProcess = spawn('npm', ['start'], {
            cwd: SERVICE_DIR,
            shell: true,
            stdio: isDev ? 'inherit' : 'pipe',
            env: {
                ...process.env,
                PORT: SERVICE_PORT.toString(),
            },
        });

        serviceProcess.on('error', (error) => {
            console.error('[Service] Failed to start:', error);
            serviceProcess = null;
        });

        serviceProcess.on('exit', (code, signal) => {
            console.log(`[Service] Process exited with code ${code}, signal ${signal}`);
            serviceProcess = null;
        });

        await new Promise((resolve) => setTimeout(resolve, 3000));

        const isRunning = await isServiceRunning();
        if (isRunning) {
            console.log('[Service] ✅ Successfully started and verified');
            return true;
        } else {
            console.warn('[Service] ⚠️ Process started but server not responding');
            return false;
        }
    } catch (error) {
        console.error('[Service] Error starting:', error);
        serviceProcess = null;
        return false;
    }
}

export function stopService(): void {
    if (serviceProcess) {
        console.log('[Service] Stopping Service...');
        serviceProcess.kill('SIGTERM');
        serviceProcess = null;
    }
}

export function getServiceUrl(): string {
    return SERVICE_URL;
}
```

Then update `electron/main/main.ts` to include the new service manager.

## Customization

### Custom Authentication

If your service requires authentication:

```javascript
class ServiceTester extends ServiceTester {
  constructor() {
    super(SERVICE_CONFIG);
    if (SERVICE_CONFIG.apiKey) {
      this.headers = {
        'Authorization': `Bearer ${SERVICE_CONFIG.apiKey}`,
      };
    }
  }

  async makeRequest(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    const mergedOptions = {
      ...options,
      headers: {
        ...this.headers,
        ...options.headers,
      },
    };
    return super.makeRequest(url, mergedOptions);
  }
}
```

### Custom Response Parsing

If the API structure differs significantly:

```javascript
parseSearchResults(data) {
  // Custom parsing logic
  if (data.customField && Array.isArray(data.customField)) {
    return data.customField.map(item => ({
      id: item.customId,
      title: item.customTitle,
      // ... map other fields
    }));
  }
  return [];
}
```

### Custom Test Logic

Override test methods for service-specific behavior:

```javascript
async testStreaming(episodeId = null, episodeNumber = 1) {
  // Custom streaming test logic
  // Call super.testStreaming() for default behavior
  return super.testStreaming(episodeId, episodeNumber);
}
```

## Testing Your New Service

1. **Run discovery test**: `npm run test:api:servicename`
2. **Verify service is available**: Check console output
3. **Update config**: Adjust endpoints based on discovery results
4. **Run provider tests**: `npm run test:api:servicename:providers`
5. **Run performance tests**: `npm run test:api:servicename:performance`
6. **Run comparison**: `npm run test:api:comparison`

## Common Issues

### Service Not Found
- Check service directory exists
- Verify port is correct
- Check service is actually running

### API Structure Mismatch
- Update `getSearchUrl()`, `getInfoUrl()`, `getWatchUrl()` methods
- Override parsing methods if needed
- Check actual API documentation

### Authentication Failures
- Verify API key is set in environment
- Check authentication header format
- Review service documentation

## Examples

See existing implementations:
- `tests/integration/api/services/kuroji/` - Full API service example
- `tests/integration/api/services/aniapi/` - Public API example
- `tests/integration/api/services/media-servers/seanime/` - Media server example

## Next Steps

After adding a new service:
1. Run all tests to verify it works
2. Update comparison test to include it
3. Document any service-specific quirks
4. Add to main process if it should auto-start



