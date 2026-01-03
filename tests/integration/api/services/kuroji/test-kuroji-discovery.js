/**
 * Kuroji API Discovery Tests
 * Tests basic connectivity, API structure, and authentication
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { KUROJI_CONFIG } from './kuroji-config.js';

class KurojiTester extends ServiceTester {
  constructor() {
    super(KUROJI_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    // Kuroji API structure needs to be discovered
    // Common patterns: /api/anime/search?q=, /anime/search/, etc.
    return `/api/anime/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/anime/info/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/anime/watch/${encodeURIComponent(episodeId)}`;
  }
}

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Kuroji API Discovery Tests                              ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${KUROJI_CONFIG.baseUrl}`);
  console.log('');

  const tester = new KurojiTester();
  const runner = new TestRunner(tester);

  try {
    // Run discovery suite
    await runner.runDiscoverySuite();

    // Get and display results
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));

    // Save results to file (optional)
    // fs.writeFileSync('kuroji-discovery-results.json', ResultFormatter.formatJSON(results));

    return results;
  } catch (error) {
    console.error('❌ Discovery tests failed:', error);
    process.exit(1);
  }
}

// Run tests if executed directly
runDiscoveryTests().catch(console.error);

export { runDiscoveryTests, KurojiTester };

