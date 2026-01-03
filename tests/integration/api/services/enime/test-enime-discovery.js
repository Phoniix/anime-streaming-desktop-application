/**
 * Enime API Discovery Tests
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

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Enime API Discovery Tests                               ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${ENIME_CONFIG.baseUrl}`);
  console.log('');

  const tester = new EnimeTester();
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

export { runDiscoveryTests, EnimeTester };

