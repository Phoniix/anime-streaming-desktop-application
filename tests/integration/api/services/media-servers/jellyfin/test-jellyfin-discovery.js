/**
 * Jellyfin Discovery Tests
 */

import { ServiceTester } from '../../base/ServiceTester.js';
import { TestRunner } from '../../base/TestRunner.js';
import { ResultFormatter } from '../../base/ResultFormatter.js';
import { JELLYFIN_CONFIG } from './jellyfin-config.js';

class JellyfinTester extends ServiceTester {
  constructor() {
    super(JELLYFIN_CONFIG);
    // Jellyfin requires API key in headers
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
}

async function runDiscoveryTests() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Jellyfin Discovery Tests                                ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${JELLYFIN_CONFIG.baseUrl}`);
  if (JELLYFIN_CONFIG.apiKey) {
    console.log('API Key: Provided');
  } else {
    console.log('API Key: Not provided (required for most endpoints)');
  }
  console.log('');

  const tester = new JellyfinTester();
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

export { runDiscoveryTests, JellyfinTester };

