/**
 * AniAPI Discovery Tests
 */

import { ServiceTester } from '../base/ServiceTester.js';
import { TestRunner } from '../base/TestRunner.js';
import { ResultFormatter } from '../base/ResultFormatter.js';
import { ANIAPI_CONFIG } from './aniapi-config.js';

class AniAPITester extends ServiceTester {
  constructor() {
    super(ANIAPI_CONFIG);
    // Add API key to headers if available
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

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   AniAPI Discovery Tests                                 ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${ANIAPI_CONFIG.baseUrl}`);
  if (ANIAPI_CONFIG.apiKey) {
    console.log('API Key: Provided');
  } else {
    console.log('API Key: Not provided (may be required)');
  }
  console.log('');

  const tester = new AniAPITester();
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

export { runDiscoveryTests, AniAPITester };

