/**
 * Seanime Discovery Tests
 */

import { ServiceTester } from '../../base/ServiceTester.js';
import { TestRunner } from '../../base/TestRunner.js';
import { ResultFormatter } from '../../base/ResultFormatter.js';
import { SEANIME_CONFIG } from './seanime-config.js';

class SeanimeTester extends ServiceTester {
  constructor() {
    super(SEANIME_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    return `/api/library/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/library/anime/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/stream/${encodeURIComponent(episodeId)}`;
  }
}

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Seanime Discovery Tests                                  ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${SEANIME_CONFIG.baseUrl}`);
  console.log('');

  const tester = new SeanimeTester();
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

runDiscoveryTests().catch(console.error);

export { runDiscoveryTests, SeanimeTester };

