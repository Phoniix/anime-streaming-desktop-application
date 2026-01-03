/**
 * Kuroji API Provider Tests
 * Tests all available providers in Kuroji API
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { KUROJI_CONFIG } from './kuroji-config.js';
import { TEST_ANIME } from '../../utils/test-helpers.js';

class KurojiTester extends ServiceTester {
  constructor() {
    super(KUROJI_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    if (provider) {
      return `/api/anime/${provider.id || provider.route}/search?q=${encodeURIComponent(query)}`;
    }
    return `/api/anime/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    if (provider) {
      return `/api/anime/${provider.id || provider.route}/info/${encodeURIComponent(animeId)}`;
    }
    return `/api/anime/info/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    if (provider) {
      return `/api/anime/${provider.id || provider.route}/watch/${encodeURIComponent(episodeId)}`;
    }
    return `/api/anime/watch/${encodeURIComponent(episodeId)}`;
  }
}

async function runProviderTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Kuroji API Provider Tests                               ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${KUROJI_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  console.log('');

  const tester = new KurojiTester();
  const runner = new TestRunner(tester);

  // First, check if service is available
  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Kuroji API is not available');
    console.log('💡 Make sure Kuroji API is running on', KUROJI_CONFIG.baseUrl);
    process.exit(1);
  }

  // TODO: Discover providers from API
  // For now, use common provider list (needs to be discovered)
  const providers = [
    { id: 'animepahe', name: 'AnimePahe' },
    { id: 'animekai', name: 'AnimeKai' },
    { id: 'zoro', name: 'Zoro' },
    // Add more as discovered
  ];

  try {
    // Run provider suite
    await runner.runProviderSuite(providers);

    // Get and display results
    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));

    // Summary
    const providerResults = results.suites?.providers;
    if (providerResults) {
      console.log('╔═══════════════════════════════════════════════════════════╗');
      console.log('║   Summary                                                    ║');
      console.log('╚═══════════════════════════════════════════════════════════╝');
      console.log(`Total Providers: ${providerResults.providers}`);
      console.log(`Working: ${providerResults.working}`);
      console.log(`Failed: ${providerResults.failed}`);
      console.log('');
    }

    return results;
  } catch (error) {
    console.error('❌ Provider tests failed:', error);
    process.exit(1);
  }
}

// Run tests if executed directly
runProviderTests().catch(console.error);

export { runProviderTests, KurojiTester };

