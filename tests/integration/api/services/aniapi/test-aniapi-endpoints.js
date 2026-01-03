/**
 * AniAPI Endpoint Tests
 * Tests all available AniAPI endpoints
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { ANIAPI_CONFIG } from './aniapi-config.js';
import { TEST_ANIME } from '../../utils/test-helpers.js';

class AniAPITester extends ServiceTester {
  constructor() {
    super(ANIAPI_CONFIG);
    if (ANIAPI_CONFIG.apiKey) {
      this.headers = {
        'Authorization': `Bearer ${ANIAPI_CONFIG.apiKey}`,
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
    return `/v1/anime?title=${encodeURIComponent(query)}`;
  }

  getInfoUrl(animeId, provider = null) {
    return `/v1/anime/${encodeURIComponent(animeId)}`;
  }

  getWatchUrl(episodeId, provider = null) {
    return `/v1/episode/${encodeURIComponent(episodeId)}`;
  }
}

async function runEndpointTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   AniAPI Endpoint Tests                                   ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${ANIAPI_CONFIG.baseUrl}`);
  console.log(`Test Anime: ${TEST_ANIME.naruto.title}`);
  console.log('');

  const tester = new AniAPITester();
  const runner = new TestRunner(tester);

  const isAvailable = await tester.isAvailable();
  if (!isAvailable) {
    console.log('❌ AniAPI is not available');
    process.exit(1);
  }

  try {
    // Test search
    await tester.testSearch();
    
    // Test info
    await tester.testInfo();
    
    // Test streaming (if available)
    await tester.testStreaming();

    const results = runner.getResults();
    console.log(ResultFormatter.formatText(results));
    return results;
  } catch (error) {
    console.error('❌ Endpoint tests failed:', error);
    process.exit(1);
  }
}

runEndpointTests().catch(console.error);

export { runEndpointTests, AniAPITester };

