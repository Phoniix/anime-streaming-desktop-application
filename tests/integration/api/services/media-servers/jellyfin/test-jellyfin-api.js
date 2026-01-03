/**
 * Jellyfin API Tests
 * Tests Jellyfin-specific API endpoints (media library, streaming, anime features)
 */

import { ServiceTester } from '../../base/ServiceTester.js';
import { TestRunner } from '../../base/TestRunner.js';
import { ResultFormatter } from '../../base/ResultFormatter.js';
import { JELLYFIN_CONFIG } from './jellyfin-config.js';
import { makeRequest } from '../../../utils/http-client.js';
import { TEST_ANIME } from '../../../utils/test-helpers.js';

class JellyfinTester extends ServiceTester {
  constructor() {
    super(JELLYFIN_CONFIG);
    if (JELLYFIN_CONFIG.apiKey) {
      this.headers = {
        'X-Emby-Authorization': `MediaBrowser Client="Test", Device="Test", DeviceId="test", Version="1.0.0", Token="${JELLYFIN_CONFIG.apiKey}"`,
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
    const apiKey = JELLYFIN_CONFIG.apiKey ? `&api_key=${JELLYFIN_CONFIG.apiKey}` : '';
    return `/Search?SearchTerm=${encodeURIComponent(query)}${apiKey}`;
  }

  getInfoUrl(animeId, provider = null) {
    const apiKey = JELLYFIN_CONFIG.apiKey ? `?api_key=${JELLYFIN_CONFIG.apiKey}` : '';
    return `/Items/${encodeURIComponent(animeId)}${apiKey}`;
  }

  getWatchUrl(episodeId, provider = null) {
    const apiKey = JELLYFIN_CONFIG.apiKey ? `?api_key=${JELLYFIN_CONFIG.apiKey}` : '';
    return `/Videos/${encodeURIComponent(episodeId)}/stream${apiKey}`;
  }

  parseSearchResults(data) {
    // Jellyfin returns { Items: [...] }
    if (data.Items && Array.isArray(data.Items)) {
      return data.Items;
    }
    return [];
  }
}

async function runApiTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Jellyfin API Tests                                      ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${JELLYFIN_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  if (!JELLYFIN_CONFIG.apiKey) {
    console.log('⚠️  Warning: API key not provided - many endpoints may fail');
  }
  console.log('');

  const tester = new JellyfinTester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ Jellyfin is not available');
    console.log('💡 Make sure Jellyfin is running on', JELLYFIN_CONFIG.baseUrl);
    process.exit(1);
  }

  try {
    // Test media library endpoints
    console.log('\n📚 Testing Media Library Endpoints...');
    await tester.testSearch();
    await tester.testInfo();

    // Test streaming endpoints
    console.log('\n🎬 Testing Streaming Endpoints...');
    await tester.testStreaming();

    // Test system info (if available)
    console.log('\nℹ️  Testing System Info...');
    try {
      const systemResult = await makeRequest(`${JELLYFIN_CONFIG.baseUrl}/System/Info`, {
        headers: tester.headers,
      });
      if (systemResult.success) {
        console.log('   ✅ System info endpoint works');
      }
    } catch (error) {
      console.log('   ⚠️  System info endpoint not available');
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

export { runApiTests, JellyfinTester };

