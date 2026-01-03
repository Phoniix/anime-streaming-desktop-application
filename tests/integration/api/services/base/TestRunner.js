/**
 * Generic Test Runner
 * Executes test suites and manages test dependencies
 */

import { sleep } from '../../utils/test-helpers.js';

export class TestRunner {
  constructor(serviceTester) {
    this.tester = serviceTester;
    this.results = {
      service: serviceTester.serviceName,
      timestamp: new Date().toISOString(),
      suites: {},
      overall: {
        passed: 0,
        failed: 0,
        skipped: 0,
      },
    };
  }

  /**
   * Run discovery test suite
   * @returns {Promise<object>} Discovery test results
   */
  async runDiscoverySuite() {
    console.log(`\n🔍 Running Discovery Tests for ${this.tester.serviceName}`);
    console.log('═══════════════════════════════════════════════════════════');

    const suiteResults = {
      name: 'Discovery',
      tests: {},
      available: false,
      endpoints: [],
      authentication: 'UNKNOWN',
    };

    // Test 1: Health Check
    console.log('\n🧪 Test 1: Health Check');
    const healthResult = await this.tester.testHealthCheck();
    suiteResults.tests.healthCheck = healthResult;
    suiteResults.available = healthResult.success;

    if (healthResult.success) {
      console.log(`   ✅ Service is available (${healthResult.duration.toFixed(0)}ms)`);
    } else {
      console.log(`   ❌ Service is not available: ${healthResult.error}`);
      this.results.suites.discovery = suiteResults;
      return suiteResults;
    }

    await sleep(500);

    // Test 2: API Structure (if health check passed)
    console.log('\n🧪 Test 2: API Structure');
    const structureResult = await this.testApiStructure();
    suiteResults.tests.apiStructure = structureResult;
    suiteResults.endpoints = structureResult.endpoints || [];

    if (structureResult.success) {
      console.log(`   ✅ Found ${structureResult.endpoints?.length || 0} endpoints`);
    } else {
      console.log(`   ⚠️  Could not determine API structure: ${structureResult.error}`);
    }

    await sleep(500);

    // Test 3: Authentication Requirements
    console.log('\n🧪 Test 3: Authentication');
    const authResult = await this.testAuthentication();
    suiteResults.tests.authentication = authResult;
    suiteResults.authentication = authResult.required ? 'REQUIRED' : 'NOT_REQUIRED';

    if (authResult.required) {
      console.log(`   ⚠️  Authentication required: ${authResult.type || 'Unknown'}`);
    } else {
      console.log(`   ✅ No authentication required`);
    }

    this.results.suites.discovery = suiteResults;
    this.results.overall.passed += suiteResults.available ? 1 : 0;
    this.results.overall.failed += suiteResults.available ? 0 : 1;

    return suiteResults;
  }

  /**
   * Run provider test suite
   * @param {Array} providers - List of providers to test
   * @returns {Promise<object>} Provider test results
   */
  async runProviderSuite(providers = []) {
    console.log(`\n📋 Running Provider Tests for ${this.tester.serviceName}`);
    console.log('═══════════════════════════════════════════════════════════');

    const suiteResults = {
      name: 'Providers',
      providers: providers.length,
      results: [],
      working: 0,
      failed: 0,
    };

    if (providers.length === 0) {
      console.log('\n⚠️  No providers configured for testing');
      this.results.suites.providers = suiteResults;
      return suiteResults;
    }

    for (const provider of providers) {
      console.log(`\n🧪 Testing Provider: ${provider.id || provider.name || 'Unknown'}`);
      
      const providerResult = {
        id: provider.id || provider.name,
        name: provider.name || provider.id,
        search: { success: false, duration: 0 },
        info: { success: false, duration: 0 },
        streaming: { success: false, duration: 0, sourcesCount: 0 },
        overall: { working: false, score: 0 },
      };

      try {
        // Test search
        const searchUrl = this.tester.getSearchUrl(this.tester.testAnime.title, provider);
        const searchResponse = await this.tester.makeRequest(searchUrl);
        providerResult.search.success = searchResponse.success;
        providerResult.search.duration = searchResponse.duration;

        if (searchResponse.success) {
          const animeId = this.tester.parseSearchResults(searchResponse.data)[0]?.id;
          
          if (animeId) {
            // Test info
            const infoUrl = this.tester.getInfoUrl(animeId, provider);
            const infoResponse = await this.tester.makeRequest(infoUrl);
            providerResult.info.success = infoResponse.success;
            providerResult.info.duration = infoResponse.duration;

            if (infoResponse.success) {
              const episodes = this.tester.parseEpisodes(infoResponse.data);
              const episodeId = extractEpisodeId({ episodes }, 1);

              if (episodeId) {
                // Test streaming
                const watchUrl = this.tester.getWatchUrl(episodeId, provider);
                const watchResponse = await this.tester.makeRequest(watchUrl);
                providerResult.streaming.success = watchResponse.success;
                providerResult.streaming.duration = watchResponse.duration;

                if (watchResponse.success) {
                  const sources = this.tester.parseStreamingSources(watchResponse.data);
                  providerResult.streaming.sourcesCount = sources.length;
                }
              }
            }
          }
        }

        // Calculate score
        let score = 0;
        if (providerResult.search.success) score += 25;
        if (providerResult.info.success) score += 25;
        if (providerResult.streaming.success) score += 25;
        if (providerResult.streaming.sourcesCount > 0) score += 25;

        providerResult.overall.score = score;
        providerResult.overall.working = score >= 75;

        if (providerResult.overall.working) {
          suiteResults.working++;
          console.log(`   ✅ Working (Score: ${score}/100)`);
        } else {
          suiteResults.failed++;
          console.log(`   ❌ Failed (Score: ${score}/100)`);
        }

        await sleep(500);
      } catch (error) {
        providerResult.error = error.message;
        suiteResults.failed++;
        console.log(`   ❌ Error: ${error.message}`);
      }

      suiteResults.results.push(providerResult);
    }

    this.results.suites.providers = suiteResults;
    return suiteResults;
  }

  /**
   * Run performance test suite
   * @param {object} config - Performance test configuration
   * @returns {Promise<object>} Performance test results
   */
  async runPerformanceSuite(config = {}) {
    console.log(`\n⏱️  Running Performance Tests for ${this.tester.serviceName}`);
    console.log('═══════════════════════════════════════════════════════════');

    const suiteResults = {
      name: 'Performance',
      iterations: config.iterations || 10,
      results: [],
    };

    // Get test data from previous tests
    const searchResult = this.tester.results.tests.search;
    const infoResult = this.tester.results.tests.info;
    const streamingResult = this.tester.results.tests.streaming;

    if (!searchResult || !searchResult.success) {
      console.log('\n⚠️  Search test must pass before performance testing');
      this.results.suites.performance = suiteResults;
      return suiteResults;
    }

    const testUrls = [];
    if (searchResult.animeId) {
      testUrls.push({ name: 'Search', url: this.tester.getSearchUrl(this.tester.testAnime.title) });
    }
    if (infoResult?.animeInfo?.id) {
      testUrls.push({ name: 'Info', url: this.tester.getInfoUrl(infoResult.animeInfo.id) });
    }
    if (streamingResult?.sources?.length > 0) {
      // Would need episode ID for streaming test
    }

    for (const testUrl of testUrls) {
      console.log(`\n⏱️  Testing: ${testUrl.name}`);
      const perfResults = [];

      for (let i = 0; i < suiteResults.iterations; i++) {
        try {
          const start = Date.now();
          const response = await this.tester.makeRequest(testUrl.url);
          const duration = Date.now() - start;

          perfResults.push({
            success: response.success,
            duration,
            iteration: i + 1,
          });

          await sleep(100); // Small delay between requests
        } catch (error) {
          perfResults.push({
            success: false,
            duration: 0,
            error: error.message,
            iteration: i + 1,
          });
        }
      }

      suiteResults.results.push({
        endpoint: testUrl.name,
        results: perfResults,
      });
    }

    this.results.suites.performance = suiteResults;
    return suiteResults;
  }

  /**
   * Test API structure
   * @returns {Promise<object>} API structure test result
   */
  async testApiStructure() {
    // Try common endpoints
    const commonEndpoints = ['/api', '/docs', '/swagger', '/health', '/status'];
    const foundEndpoints = [];

    for (const endpoint of commonEndpoints) {
      try {
        const response = await this.tester.makeRequest(endpoint, { timeout: 2000 });
        if (response.success || response.statusCode === 200) {
          foundEndpoints.push(endpoint);
        }
      } catch {
        // Endpoint doesn't exist, continue
      }
    }

    return {
      success: true,
      endpoints: foundEndpoints,
    };
  }

  /**
   * Test authentication requirements
   * @returns {Promise<object>} Authentication test result
   */
  async testAuthentication() {
    // Try making a request without auth
    try {
      const response = await this.tester.makeRequest('/', { timeout: 2000 });
      
      // If we get 401/403, auth is required
      if (response.statusCode === 401 || response.statusCode === 403) {
        return {
          required: true,
          type: 'API_KEY_OR_TOKEN',
        };
      }

      return {
        required: false,
      };
    } catch {
      return {
        required: 'UNKNOWN',
      };
    }
  }

  /**
   * Get all test results
   * @returns {object} Complete test results
   */
  getResults() {
    return this.results;
  }
}

