/**
 * AniAPI Performance Tests
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { ANIAPI_CONFIG } from './aniapi-config.js';

class AniAPITester extends ServiceTester {
  constructor() {
    super(ANIAPI_CONFIG);
    if (ANIAPI_CONFIG.apiKey) {
      this.headers = {
        'Authorization': `Bearer ${ANIAPI_CONFIG.apiKey}`,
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

  getSearchUrl(query, provider = null) {
    return `/v1/anime?title=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/v1/anime/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/v1/episode/${encodeURIComponent(episodeId)}`;
  }
}

const PERFORMANCE_CONFIG = {
  iterations: 10,
  concurrentRequests: 20,
  rateLimitRequests: 100,
  rateLimitDuration: 10,
  aggressiveRequests: 50,
};

async function runPerformanceTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   AniAPI Performance Tests                                ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');

  const tester = new AniAPITester();
  const runner = new TestRunner(tester);

  console.log('🔍 Running basic tests to get test data...\n');
  await runner.runDiscoverySuite();
  await tester.testSearch();
  await tester.testInfo();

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

runPerformanceTests().catch(console.error);

export { runPerformanceTests, AniAPITester };

