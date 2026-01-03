/**
 * Enime API Performance Tests
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { ENIME_CONFIG } from './enime-config.js';

class EnimeTester extends ServiceTester {
  constructor() {
    super(ENIME_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    return `/api/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/anime/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/watch/${encodeURIComponent(episodeId)}`;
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
  console.log('║   Enime API Performance Tests                             ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');

  const tester = new EnimeTester();
  const runner = new TestRunner(tester);

  console.log('🔍 Running basic tests to get test data...\n');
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

runPerformanceTests().catch(console.error);

export { runPerformanceTests, EnimeTester };

