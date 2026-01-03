/**
 * Seanime API Tests
 * Tests Seanime-specific API endpoints (library, streaming, AniList integration)
 */

import { ServiceTester } from '../../base/ServiceTester.js';
import { TestRunner } from '../../base/TestRunner.js';
import { ResultFormatter } from '../../base/ResultFormatter.js';
import { SEANIME_CONFIG } from './seanime-config.js';
import { makeRequest } from '../../../utils/http-client.js';
import { TEST_ANIME } from '../../../utils/test-helpers.js';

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

async function runApiTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Seanime API Tests                                       ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${SEANIME_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  console.log('');

  const tester = new SeanimeTester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Seanime is not available');
    console.log('💡 Make sure Seanime is running on', SEANIME_CONFIG.baseUrl);
    process.exit(1);
  }

  try {
    // Test library endpoints
    console.log('\n📚 Testing Library Endpoints...');
    await tester.testSearch();
    await tester.testInfo();

    // Test streaming endpoints
    console.log('\n🎬 Testing Streaming Endpoints...');
    await tester.testStreaming();

    // Test AniList integration (if available)
    console.log('\n🔗 Testing AniList Integration...');
    try {
      const anilistResult = await makeRequest(`${SEANIME_CONFIG.baseUrl}/api/anilist/info/${TEST_ANIME.naruto.anilistId}`);
      if (anilistResult.success) {
        console.log('   ✅ AniList integration works');
      }
    } catch (error) {
      console.log('   ⚠️  AniList integration not available or failed');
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

export { runApiTests, SeanimeTester };

