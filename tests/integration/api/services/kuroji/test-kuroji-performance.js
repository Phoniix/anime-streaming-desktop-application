/**
 * Kuroji API Performance Tests
 * Tests response times, concurrent requests, and stress handling
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { calculateStats } from '../../utils/test-helpers.js';
import { KUROJI_CONFIG } from './kuroji-config.js';
import { sleep } from '../../utils/test-helpers.js';

class KurojiTester extends ServiceTester {
  constructor() {
    super(KUROJI_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    return `/api/anime/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/anime/info/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/anime/watch/${encodeURIComponent(episodeId)}`;
  }
}

const PERFORMANCE_CONFIG = {
  iterations: 10,
  concurrentRequests: 20,
  rateLimitRequests: 100,
  rateLimitDuration: 10, // seconds
  aggressiveRequests: 50,
};

async function runPerformanceTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Kuroji API Performance Tests                            ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${KUROJI_CONFIG.baseUrl}`);
  console.log('');

  const tester = new KurojiTester();
  const runner = new TestRunner(tester);

  // First, run basic tests to get test data
  console.log('🔍 Running basic tests to get test data...\n');
  await runner.runDiscoverySuite();
  await tester.testSearch();
  await tester.testInfo();
  await tester.testStreaming();

  // Check if we have test data
  const searchResult = tester.results.tests.search;
  if (!searchResult || !searchResult.success) {
    console.log('❌ Cannot run performance tests - search test must pass first');
    process.exit(1);
  }

  try {
    // Run performance suite
    await runner.runPerformanceSuite(PERFORMANCE_CONFIG);

    // Additional performance tests
    console.log('\n💥 Running Concurrent Request Test...');
    await testConcurrentRequests(tester, searchResult.animeId);

    console.log('\n⚡ Running Rate Limit Test...');
    await testRateLimiting(tester, searchResult.animeId);

    console.log('\n🚀 Running Aggressive Load Test...');
    await testAggressiveLoad(tester, searchResult.animeId);

    // Get and display results
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));

    return results;
  } catch (error) {
    console.error('❌ Performance tests failed:', error);
    process.exit(1);
  }
}

async function testConcurrentRequests(tester, animeId) {
  const url = tester.getInfoUrl(animeId);
  const requests = [];
  const startTime = Date.now();

  for (let i = 0; i < PERFORMANCE_CONFIG.concurrentRequests; i++) {
    requests.push(tester.makeRequest(url).catch(err => ({ error: err.message })));
  }

  const results = await Promise.all(requests);
  const duration = Date.now() - startTime;
  const successful = results.filter(r => r.success).length;
  const durations = results.filter(r => r.success && r.duration).map(r => r.duration);

  console.log(`   Completed ${PERFORMANCE_CONFIG.concurrentRequests} requests in ${duration}ms`);
  console.log(`   Successful: ${successful}/${PERFORMANCE_CONFIG.concurrentRequests}`);
  if (durations.length > 0) {
    const stats = calculateStats(durations);
    console.log(`   Average: ${stats.avg}ms`);
    console.log(`   Min/Max: ${stats.min}ms / ${stats.max}ms`);
  }
}

async function testRateLimiting(tester, animeId) {
  const url = tester.getInfoUrl(animeId);
  const interval = 1000 / (PERFORMANCE_CONFIG.rateLimitRequests / PERFORMANCE_CONFIG.rateLimitDuration);
  const requests = [];
  const startTime = Date.now();

  for (let i = 0; i < PERFORMANCE_CONFIG.rateLimitRequests; i++) {
    requests.push(
      tester.makeRequest(url).catch(err => ({ error: err.message }))
    );
    if (i < PERFORMANCE_CONFIG.rateLimitRequests - 1) {
      await sleep(interval);
    }
  }

  const results = await Promise.all(requests);
  const duration = (Date.now() - startTime) / 1000;
  const successful = results.filter(r => r.success).length;
  const actualRate = successful / duration;

  console.log(`   Completed ${PERFORMANCE_CONFIG.rateLimitRequests} requests in ${duration.toFixed(2)}s`);
  console.log(`   Successful: ${successful}/${PERFORMANCE_CONFIG.rateLimitRequests}`);
  console.log(`   Actual Rate: ${actualRate.toFixed(2)} requests/second`);
}

async function testAggressiveLoad(tester, animeId) {
  const url = tester.getInfoUrl(animeId);
  const requests = [];
  const startTime = Date.now();

  for (let i = 0; i < PERFORMANCE_CONFIG.aggressiveRequests; i++) {
    requests.push(tester.makeRequest(url).catch(err => ({ error: err.message })));
    if (i % 10 === 0 && i > 0) {
      await sleep(50);
    }
  }

  const results = await Promise.all(requests);
  const duration = Date.now() - startTime;
  const successful = results.filter(r => r.success).length;
  const rate = successful / (duration / 1000);

  console.log(`   Completed ${PERFORMANCE_CONFIG.aggressiveRequests} requests in ${(duration / 1000).toFixed(2)}s`);
  console.log(`   Successful: ${successful}/${PERFORMANCE_CONFIG.aggressiveRequests}`);
  console.log(`   Rate: ${rate.toFixed(2)} requests/second`);
}

// Run tests if executed directly
runPerformanceTests().catch(console.error);

export { runPerformanceTests, KurojiTester };

