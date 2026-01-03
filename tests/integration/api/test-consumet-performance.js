// Comprehensive Consumet API Performance & Stress Tests
import https from 'https';
import http from 'http';

const CONSUMET_BASE_URL = process.env.CONSUMET_URL || 'http://localhost:3001';
const PROTOCOL = CONSUMET_BASE_URL.startsWith('https') ? https : http;

// Provider priority order (tested and working)
const PROVIDERS = [
  { name: 'animepahe', route: 'animepahe', infoFormat: 'path' }, // /info/:id
  { name: 'hianime', route: 'hianime', infoFormat: 'query' }, // /info?id=...
  { name: 'animekai', route: 'animekai', infoFormat: 'path' },
  { name: 'animesaturn', route: 'animesaturn', infoFormat: 'path' },
  { name: 'kickassanime', route: 'kickassanime', infoFormat: 'path' },
  { name: 'animeunity', route: 'animeunity', infoFormat: 'query' },
];

let selectedProvider = null;
let testAnimeId = null;
let testEpisodeId = null;
let testSearchQuery = 'Naruto';

// Test configuration
const CONFIG = {
  // Performance test settings
  performanceTests: {
    iterations: 10, // Number of requests to average
    timeout: 30000, // 30 second timeout per request
  },
  
  // Stress test settings
  stressTests: {
    concurrentRequests: 20, // Number of simultaneous requests
    batchSize: 5, // Requests per batch
    batches: 4, // Number of batches to run
    delayBetweenBatches: 2000, // 2 seconds between batches
  },
  
  // Rate limit test settings
  rateLimitTests: {
    requestsPerSecond: 10, // Target requests per second
    duration: 10, // Test for 10 seconds
    warmupRequests: 5, // Warmup requests before timing
  },
};

// Statistics tracking
const stats = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  totalResponseTime: 0,
  minResponseTime: Infinity,
  maxResponseTime: 0,
  responseTimes: [],
  errors: [],
};

/**
 * Make HTTP request and measure response time
 */
async function makeRequest(url, options = {}) {
  const {
    timeout = 10000,
    logDetails = false,
  } = options;

  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    stats.totalRequests++;

    const req = PROTOCOL.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const end = process.hrtime.bigint();
        const duration = Number(end - start) / 1_000_000; // Convert to milliseconds

        try {
          const json = data ? JSON.parse(data) : {};
          const result = {
            statusCode: res.statusCode,
            duration,
            data: json,
            success: res.statusCode === 200,
            size: data.length,
          };

          // Update statistics
          if (result.success) {
            stats.successfulRequests++;
            stats.totalResponseTime += duration;
            stats.responseTimes.push(duration);
            
            if (duration < stats.minResponseTime) {
              stats.minResponseTime = duration;
            }
            if (duration > stats.maxResponseTime) {
              stats.maxResponseTime = duration;
            }
          } else {
            stats.failedRequests++;
            stats.errors.push({
              url,
              statusCode: res.statusCode,
              duration,
            });
          }

          if (logDetails) {
            console.log(`   ${result.success ? '✅' : '❌'} ${res.statusCode} - ${duration.toFixed(2)}ms`);
          }

          resolve(result);
        } catch (e) {
          stats.failedRequests++;
          const result = {
            statusCode: res.statusCode,
            duration,
            data: data.substring(0, 200),
            success: false,
            error: 'Not JSON',
          };
          resolve(result);
        }
      });
    });

    req.on('error', (error) => {
      const end = process.hrtime.bigint();
      const duration = Number(end - start) / 1_000_000;
      stats.failedRequests++;
      stats.errors.push({ url, error: error.message, duration });
      reject(error);
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      stats.failedRequests++;
      const error = new Error('Request timeout');
      stats.errors.push({ url, error: 'Timeout', duration: timeout });
      reject(error);
    });
  });
}

/**
 * Find working provider and test data
 */
async function findWorkingProvider() {
  console.log('');
  console.log('🔍 Finding Working Provider...');
  console.log('═══════════════════════════════════════════════════════════');
  
  for (const provider of PROVIDERS) {
    console.log(`\n🧪 Testing Provider: ${provider.name}`);
    
    try {
      // Test search
      const searchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/${encodeURIComponent(testSearchQuery)}`;
      console.log(`   Testing search: ${searchUrl}`);
      
      const searchResult = await makeRequest(searchUrl, { timeout: 15000 });
      
      if (searchResult.success && searchResult.data) {
        let animeId = null;
        let episodeId = null;
        
        // Extract anime ID from search results
        if (searchResult.data.results && Array.isArray(searchResult.data.results) && searchResult.data.results.length > 0) {
          animeId = searchResult.data.results[0].id;
          console.log(`   ✅ Search successful! Found: "${searchResult.data.results[0].title}" (ID: ${animeId})`);
          
          // Try to get info and episodes
          let infoUrl;
          if (provider.infoFormat === 'path') {
            infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info/${encodeURIComponent(animeId)}`;
          } else {
            infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info?id=${encodeURIComponent(animeId)}`;
          }
          
          const infoResult = await makeRequest(infoUrl, { timeout: 15000 });
          
          if (infoResult.success && infoResult.data) {
            console.log(`   ✅ Info endpoint works!`);
            
            // Try to get episodes
            if (infoResult.data.episodes && Array.isArray(infoResult.data.episodes) && infoResult.data.episodes.length > 0) {
              episodeId = infoResult.data.episodes[0].id;
              console.log(`   ✅ Found episodes! First episode ID: ${episodeId}`);
              
              // Test watch endpoint
              const watchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/watch/${encodeURIComponent(episodeId)}`;
              const watchResult = await makeRequest(watchUrl, { timeout: 15000 });
              
              if (watchResult.success && watchResult.data && watchResult.data.sources) {
                console.log(`   ✅ Watch endpoint works! Found ${watchResult.data.sources.length} video sources`);
                
                selectedProvider = provider;
                testAnimeId = animeId;
                testEpisodeId = episodeId;
                
                console.log(`\n✅ Provider Selected: ${provider.name}`);
                console.log(`   Anime ID: ${testAnimeId}`);
                console.log(`   Episode ID: ${testEpisodeId}`);
                return true;
              } else {
                console.log(`   ⚠️  Watch endpoint failed or no sources found`);
              }
            } else {
              console.log(`   ⚠️  No episodes found in info response`);
            }
          } else {
            console.log(`   ⚠️  Info endpoint failed: ${infoResult.statusCode}`);
          }
        } else {
          console.log(`   ⚠️  Search succeeded but no results found`);
        }
      } else {
        console.log(`   ❌ Search failed: ${searchResult.statusCode}`);
      }
    } catch (error) {
      console.log(`   ❌ Error testing provider: ${error.message}`);
    }
    
    // Small delay between provider tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n❌ No working provider found with complete functionality!');
  return false;
}

/**
 * Calculate statistics from response times
 */
function calculateStats(responseTimes) {
  if (responseTimes.length === 0) return null;

  const sorted = [...responseTimes].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const avg = sum / sorted.length;
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];
  
  const p50 = sorted[Math.floor(sorted.length * 0.5)];
  const p90 = sorted[Math.floor(sorted.length * 0.9)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const p99 = sorted[Math.floor(sorted.length * 0.99)];

  return {
    count: sorted.length,
    avg: avg.toFixed(2),
    median: median.toFixed(2),
    min: sorted[0].toFixed(2),
    max: sorted[sorted.length - 1].toFixed(2),
    p50: p50.toFixed(2),
    p90: p90.toFixed(2),
    p95: p95.toFixed(2),
    p99: p99.toFixed(2),
  };
}

/**
 * Reset statistics
 */
function resetStats() {
  stats.totalRequests = 0;
  stats.successfulRequests = 0;
  stats.failedRequests = 0;
  stats.totalResponseTime = 0;
  stats.minResponseTime = Infinity;
  stats.maxResponseTime = 0;
  stats.responseTimes = [];
  stats.errors = [];
}

/**
 * Print statistics
 */
function printStats(testName) {
  const responseTimeStats = calculateStats(stats.responseTimes);
  
  console.log('');
  console.log(`📊 ${testName} Statistics:`);
  console.log('   Total Requests:', stats.totalRequests);
  console.log('   Successful:', stats.successfulRequests);
  console.log('   Failed:', stats.failedRequests);
  console.log('   Success Rate:', stats.totalRequests > 0 
    ? ((stats.successfulRequests / stats.totalRequests) * 100).toFixed(2) + '%'
    : '0%');
  
  if (responseTimeStats) {
    console.log('');
    console.log('   Response Times (ms):');
    console.log('     Average:', responseTimeStats.avg);
    console.log('     Median:', responseTimeStats.median);
    console.log('     Min:', responseTimeStats.min);
    console.log('     Max:', responseTimeStats.max);
    console.log('     P50:', responseTimeStats.p50);
    console.log('     P90:', responseTimeStats.p90);
    console.log('     P95:', responseTimeStats.p95);
    console.log('     P99:', responseTimeStats.p99);
  }

  if (stats.errors.length > 0 && stats.errors.length <= 10) {
    console.log('');
    console.log('   Recent Errors:');
    stats.errors.slice(0, 5).forEach((error, i) => {
      console.log(`     ${i + 1}. ${error.error || error.statusCode} (${error.duration?.toFixed(2) || 'N/A'}ms)`);
    });
  } else if (stats.errors.length > 10) {
    console.log(`   (${stats.errors.length} errors occurred - too many to display)`);
  }
}

/**
 * Get URL for endpoint based on provider
 */
function getEndpointUrl(endpoint, id) {
  const base = `${CONSUMET_BASE_URL}/anime/${selectedProvider.route}`;
  
  switch (endpoint) {
    case 'search':
      return `${base}/${encodeURIComponent(id)}`;
    case 'info':
      if (selectedProvider.infoFormat === 'path') {
        return `${base}/info/${encodeURIComponent(id)}`;
      } else {
        return `${base}/info?id=${encodeURIComponent(id)}`;
      }
    case 'watch':
      return `${base}/watch/${encodeURIComponent(id)}`;
    default:
      return base;
  }
}

/**
 * Test 1: Basic Functionality Tests
 */
async function testBasicFunctionality() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TEST 1: Basic Functionality Tests');
  console.log(`Using Provider: ${selectedProvider.name}`);
  console.log('═══════════════════════════════════════════════════════════');
  
  resetStats();

  const tests = [
    { name: 'Root Endpoint', url: `${CONSUMET_BASE_URL}/` },
    { name: 'Search Anime', url: getEndpointUrl('search', testSearchQuery) },
    { name: 'Get Anime Info', url: getEndpointUrl('info', testAnimeId) },
    { name: 'Get Streaming Links', url: getEndpointUrl('watch', testEpisodeId) },
  ];

  for (const test of tests) {
    try {
      console.log(`\n🧪 Testing: ${test.name}`);
      const result = await makeRequest(test.url, { logDetails: true, timeout: 30000 });
      
      if (result.success) {
        if (test.name === 'Get Anime Info' && result.data.episodes) {
          console.log(`   Found ${result.data.episodes.length} episodes`);
        } else if (test.name === 'Get Streaming Links' && result.data.sources) {
          console.log(`   Found ${result.data.sources.length} video sources`);
        }
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  printStats('Basic Functionality');
}

/**
 * Test 2: Response Time Performance Tests
 */
async function testResponseTimePerformance() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TEST 2: Response Time Performance Tests');
  console.log(`Testing ${CONFIG.performanceTests.iterations} iterations per endpoint`);
  console.log(`Using Provider: ${selectedProvider.name}`);
  console.log('═══════════════════════════════════════════════════════════');

  const endpoints = [
    { name: 'Root Endpoint', url: `${CONSUMET_BASE_URL}/` },
    { name: 'Search Anime', url: getEndpointUrl('search', testSearchQuery) },
    { name: 'Get Anime Info', url: getEndpointUrl('info', testAnimeId) },
    { name: 'Get Streaming Links', url: getEndpointUrl('watch', testEpisodeId) },
  ];

  for (const endpoint of endpoints) {
    console.log(`\n⏱️  Testing: ${endpoint.name}`);
    resetStats();

    const promises = [];
    for (let i = 0; i < CONFIG.performanceTests.iterations; i++) {
      promises.push(
        makeRequest(endpoint.url, { timeout: CONFIG.performanceTests.timeout })
          .catch(() => null) // Continue even if request fails
      );
      
      // Small delay to avoid hammering
      if (i < CONFIG.performanceTests.iterations - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    await Promise.all(promises);
    printStats(`${endpoint.name} Performance`);
  }
}

/**
 * Test 3: Concurrent Request Stress Tests
 */
async function testConcurrentRequests() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TEST 3: Concurrent Request Stress Tests');
  console.log(`${CONFIG.stressTests.concurrentRequests} concurrent requests`);
  console.log(`${CONFIG.stressTests.batches} batches with ${CONFIG.stressTests.batchSize} requests each`);
  console.log(`Using Provider: ${selectedProvider.name}`);
  console.log('═══════════════════════════════════════════════════════════');

  const testUrls = [
    `${CONSUMET_BASE_URL}/`,
    getEndpointUrl('info', testAnimeId),
    getEndpointUrl('watch', testEpisodeId),
  ];

  resetStats();

  for (let batch = 0; batch < CONFIG.stressTests.batches; batch++) {
    console.log(`\n💥 Batch ${batch + 1}/${CONFIG.stressTests.batches}`);
    
    const batchPromises = [];
    for (let i = 0; i < CONFIG.stressTests.batchSize; i++) {
      const url = testUrls[i % testUrls.length];
      batchPromises.push(
        makeRequest(url, { timeout: 30000 })
          .catch(() => null)
      );
    }

    const batchStart = Date.now();
    await Promise.all(batchPromises);
    const batchDuration = Date.now() - batchStart;

    console.log(`   Completed ${CONFIG.stressTests.batchSize} requests in ${batchDuration}ms`);
    console.log(`   Avg: ${(batchDuration / CONFIG.stressTests.batchSize).toFixed(2)}ms per request`);

    if (batch < CONFIG.stressTests.batches - 1) {
      await new Promise(resolve => setTimeout(resolve, CONFIG.stressTests.delayBetweenBatches));
    }
  }

  printStats('Concurrent Request Stress Test');
}

/**
 * Test 4: Rate Limiting Tests
 */
async function testRateLimiting() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TEST 4: Rate Limiting Tests');
  console.log(`Target: ${CONFIG.rateLimitTests.requestsPerSecond} requests/second`);
  console.log(`Duration: ${CONFIG.rateLimitTests.duration} seconds`);
  console.log(`Using Provider: ${selectedProvider.name}`);
  console.log('═══════════════════════════════════════════════════════════');

  const url = getEndpointUrl('info', testAnimeId);
  const interval = 1000 / CONFIG.rateLimitTests.requestsPerSecond; // ms between requests
  const totalRequests = CONFIG.rateLimitTests.requestsPerSecond * CONFIG.rateLimitTests.duration;

  resetStats();

  // Warmup
  console.log(`\n🔥 Warmup: ${CONFIG.rateLimitTests.warmupRequests} requests`);
  for (let i = 0; i < CONFIG.rateLimitTests.warmupRequests; i++) {
    await makeRequest(url).catch(() => null);
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  resetStats(); // Reset after warmup

  console.log(`\n⚡ Rate Limit Test: ${totalRequests} requests`);
  const startTime = Date.now();
  let requestCount = 0;

  const requests = [];
  for (let i = 0; i < totalRequests; i++) {
    const requestPromise = (async () => {
      const reqStart = Date.now();
      await makeRequest(url, { timeout: 10000 }).catch(() => null);
      const reqDuration = Date.now() - reqStart;
      
      requestCount++;
      if (requestCount % 10 === 0) {
        const elapsed = (Date.now() - startTime) / 1000;
        const currentRate = requestCount / elapsed;
        console.log(`   Progress: ${requestCount}/${totalRequests} (${currentRate.toFixed(2)} req/s)`);
      }
    })();

    requests.push(requestPromise);
    
    // Wait for the interval before starting next request
    if (i < totalRequests - 1) {
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }

  await Promise.all(requests);
  const totalDuration = (Date.now() - startTime) / 1000;
  const actualRate = requestCount / totalDuration;

  console.log(`\n✅ Completed ${requestCount} requests in ${totalDuration.toFixed(2)}s`);
  console.log(`   Actual Rate: ${actualRate.toFixed(2)} requests/second`);
  console.log(`   Target Rate: ${CONFIG.rateLimitTests.requestsPerSecond} requests/second`);
  console.log(`   Efficiency: ${((actualRate / CONFIG.rateLimitTests.requestsPerSecond) * 100).toFixed(2)}%`);

  printStats('Rate Limiting Test');
}

/**
 * Test 5: Aggressive Load Test
 */
async function testAggressiveLoad() {
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('TEST 5: Aggressive Load Test');
  console.log('Rapid-fire requests with minimal delays');
  console.log(`Using Provider: ${selectedProvider.name}`);
  console.log('═══════════════════════════════════════════════════════════');

  const url = getEndpointUrl('info', testAnimeId);
  const aggressiveRequests = 50;

  resetStats();

  console.log(`\n🚀 Starting ${aggressiveRequests} rapid requests...`);
  const startTime = Date.now();

  const promises = [];
  for (let i = 0; i < aggressiveRequests; i++) {
    promises.push(
      makeRequest(url, { timeout: 30000 })
        .catch(() => null)
    );
    
    // Very small delay, just enough to not completely overwhelm
    if (i % 10 === 0 && i > 0) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  await Promise.all(promises);
  const totalDuration = Date.now() - startTime;
  const rate = stats.successfulRequests / (totalDuration / 1000);

  console.log(`\n✅ Completed ${aggressiveRequests} requests in ${(totalDuration / 1000).toFixed(2)}s`);
  console.log(`   Rate: ${rate.toFixed(2)} successful requests/second`);

  printStats('Aggressive Load Test');
}

/**
 * Main test runner
 */
async function runAllTests() {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Consumet API Performance & Stress Test Suite           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${CONSUMET_BASE_URL}`);
  console.log(`Search Query: ${testSearchQuery}`);

  // Step 1: Find working provider
  const providerFound = await findWorkingProvider();
  if (!providerFound) {
    console.log('\n❌ Cannot proceed without a working provider!');
    process.exit(1);
  }

  try {
    // Basic functionality
    await testBasicFunctionality();
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Response time performance
    await testResponseTimePerformance();
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Concurrent requests
    await testConcurrentRequests();
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Rate limiting
    await testRateLimiting();
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Aggressive load
    await testAggressiveLoad();

    console.log('');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ All Tests Completed!');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('');
    console.log('📝 Summary:');
    console.log(`   Provider Used: ${selectedProvider.name}`);
    console.log('   - Basic functionality verified');
    console.log('   - Response times measured');
    console.log('   - Concurrent request handling tested');
    console.log('   - Rate limiting behavior analyzed');
    console.log('   - Aggressive load handling verified');
    console.log('');
    console.log('💡 Review the statistics above to assess Consumet performance');
    console.log('   and determine if it meets your app\'s requirements.');
    console.log('');
  } catch (error) {
    console.error('\n❌ Test suite error:', error);
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(console.error);
