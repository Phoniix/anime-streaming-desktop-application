/**
 * Aiko API Tests
 * Tests Aiko-specific API endpoints (watchlist, streaming, AniList/MyAnimeList integration)
 */

import { ServiceTester } from '../../base/ServiceTester.js';
import { TestRunner } from '../../base/TestRunner.js';
import { ResultFormatter } from '../../base/ResultFormatter.js';
import { AIKO_CONFIG } from './aiko-config.js';
import { makeRequest } from '../../../utils/http-client.js';
import { TEST_ANIME } from '../../../utils/test-helpers.js';

class AikoTester extends ServiceTester {
  constructor() {
    super(AIKO_CONFIG);
  }

  getSearchUrl(query, provider = null) {
    return `/api/search?q=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/api/anime/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/api/stream/${encodeURIComponent(episodeId)}`;
  }
}

async function runApiTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Aiko API Tests                                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${AIKO_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  console.log('');

  const tester = new AikoTester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Aiko is not available');
    console.log('💡 Make sure Aiko is running on', AIKO_CONFIG.baseUrl);
    process.exit(1);
  }

  try {
    // Test basic endpoints
    console.log('\n📚 Testing Basic Endpoints...');
    await tester.testSearch();
    await tester.testInfo();
    await tester.testStreaming();

    // Test watchlist endpoints (if available)
    console.log('\n📋 Testing Watchlist Endpoints...');
    try {
      const watchlistResult = await makeRequest(`${AIKO_CONFIG.baseUrl}/api/watchlist`);
      if (watchlistResult.success) {
        console.log('   ✅ Watchlist endpoint works');
      }
    } catch (error) {
      console.log('   ⚠️  Watchlist endpoint not available');
    }

    // Test AniList/MyAnimeList integration (if available)
    console.log('\n🔗 Testing AniList/MyAnimeList Integration...');
    try {
      const anilistResult = await makeRequest(`${AIKO_CONFIG.baseUrl}/api/anilist/info/${TEST_ANIME.naruto.anilistId}`);
      if (anilistResult.success) {
        console.log('   ✅ AniList integration works');
      }
    } catch (error) {
      console.log('   ⚠️  AniList integration not available');
    }

    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));
    return results;
  } catch (error) {
    console.error('❌ API tests failed:', error);
    process.exit(1);
  }
}

runApiTests().catch(console.error);

export { runApiTests, AikoTester };

