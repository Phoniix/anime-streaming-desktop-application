/**
 * Enime API Provider Tests
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { ENIME_CONFIG } from './enime-config.js';
import { TEST_ANIME } from '../../utils/test-helpers.js';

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

async function runProviderTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Enime API Provider Tests                                ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${ENIME_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  console.log('');

  const tester = new EnimeTester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Enime API is not available');
    console.log('💡 Make sure Enime API is running on', ENIME_CONFIG.baseUrl);
    process.exit(1);
  }

  // Providers to be discovered from API
  const providers = [];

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

runProviderTests().catch(console.error);

export { runProviderTests, EnimeTester };

