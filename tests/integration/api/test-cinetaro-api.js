// Cinetaro API Rate Limit and Performance Test
import https from 'https';
import http from 'http';

const results = {
  success: 0,
  failed: 0,
  rateLimitHit: false,
  errors: [],
  responseTimes: [],
  statusCodes: {}
};

// Test configuration
const TEST_CONFIG = {
  requestsPerSecond: 5,  // Start with 5 req/sec
  totalRequests: 50,      // Total requests to make
  testAnimeId: 1,         // AniList ID for testing (Cowboy Bebop)
  testEpisode: 1,
  testSeason: 1,
  testType: 'sub'         // 'sub' or 'dub'
};

// Helper to make HTTP request and measure time
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const protocol = url.startsWith('https') ? https : http;
    
    const req = protocol.get(url, (res) => {
      const responseTime = Date.now() - startTime;
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          responseTime,
          dataLength: data.length,
          isHTML: data.trim().startsWith('<!DOCTYPE') || data.trim().startsWith('<html')
        });
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Request timeout (15s)'));
    });
  });
}

// Test Cinetaro API
async function testCinetaro() {
  console.log('🧪 Testing Cinetaro API...\n');
  console.log(`Configuration:`);
  console.log(`  - Requests per second: ${TEST_CONFIG.requestsPerSecond}`);
  console.log(`  - Total requests: ${TEST_CONFIG.totalRequests}`);
  console.log(`  - Test anime ID: ${TEST_CONFIG.testAnimeId} (Cowboy Bebop)`);
  console.log(`  - Episode: ${TEST_CONFIG.testSeason}/${TEST_CONFIG.testEpisode} (${TEST_CONFIG.testType})\n`);
  
  const baseUrl = `https://api.cinetaro.buzz/anime/${TEST_CONFIG.testAnimeId}/${TEST_CONFIG.testSeason}/${TEST_CONFIG.testEpisode}/${TEST_CONFIG.testType}`;
  console.log(`Testing URL: ${baseUrl}\n`);
  console.log('='.repeat(60));
  
  let consecutiveErrors = 0;
  const maxConsecutiveErrors = 5;
  
  for (let i = 0; i < TEST_CONFIG.totalRequests; i++) {
    try {
      const result = await makeRequest(baseUrl);
      
      // Track status codes
      if (!results.statusCodes[result.statusCode]) {
        results.statusCodes[result.statusCode] = 0;
      }
      results.statusCodes[result.statusCode]++;
      
      // Track response times
      results.responseTimes.push(result.responseTime);
      
      if (result.statusCode === 200) {
        results.success++;
        consecutiveErrors = 0;
        
        // Check if it's an embed page (HTML) or direct video
        if (result.isHTML) {
          // It's an embed page, which is expected
          if (i === 0) {
            console.log(`✓ Request ${i + 1}: Success (${result.statusCode}) - HTML embed page (${result.responseTime}ms)`);
          }
        } else {
          // Might be direct video or JSON
          if (i === 0) {
            console.log(`✓ Request ${i + 1}: Success (${result.statusCode}) - ${result.dataLength} bytes (${result.responseTime}ms)`);
          }
        }
      } else if (result.statusCode === 429) {
        results.rateLimitHit = true;
        results.failed++;
        console.log(`\n⚠️  RATE LIMIT HIT at request ${i + 1}!`);
        console.log(`   Status: ${result.statusCode} (Too Many Requests)`);
        console.log(`   Response time: ${result.responseTime}ms`);
        break;
      } else if (result.statusCode >= 400 && result.statusCode < 500) {
        results.failed++;
        consecutiveErrors++;
        results.errors.push(`Request ${i + 1}: ${result.statusCode} - ${result.responseTime}ms`);
        
        if (i < 5 || consecutiveErrors >= maxConsecutiveErrors) {
          console.log(`✗ Request ${i + 1}: Failed (${result.statusCode}) - ${result.responseTime}ms`);
        }
        
        if (consecutiveErrors >= maxConsecutiveErrors) {
          console.log(`\n⚠️  Too many consecutive errors. Stopping test.`);
          break;
        }
      } else {
        results.failed++;
        results.errors.push(`Request ${i + 1}: ${result.statusCode}`);
      }
      
      // Rate limiting: wait between requests
      if (i < TEST_CONFIG.totalRequests - 1 && !results.rateLimitHit) {
        const delay = 1000 / TEST_CONFIG.requestsPerSecond;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      // Progress update every 10 requests
      if ((i + 1) % 10 === 0 && !results.rateLimitHit) {
        console.log(`  Progress: ${i + 1}/${TEST_CONFIG.totalRequests} requests completed`);
      }
    } catch (error) {
      results.failed++;
      consecutiveErrors++;
      results.errors.push(`Request ${i + 1}: ${error.message}`);
      
      if (i < 5 || consecutiveErrors >= maxConsecutiveErrors) {
        console.log(`✗ Request ${i + 1}: Error - ${error.message}`);
      }
      
      if (consecutiveErrors >= maxConsecutiveErrors) {
        console.log(`\n⚠️  Too many consecutive errors. Stopping test.`);
        break;
      }
      
      // Wait a bit longer on errors
      if (i < TEST_CONFIG.totalRequests - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
  }
  
  // Calculate statistics
  const totalRequests = results.success + results.failed;
  const successRate = totalRequests > 0 ? ((results.success / totalRequests) * 100).toFixed(2) : 0;
  const avgResponseTime = results.responseTimes.length > 0
    ? (results.responseTimes.reduce((a, b) => a + b, 0) / results.responseTimes.length).toFixed(2)
    : 0;
  const minResponseTime = results.responseTimes.length > 0 ? Math.min(...results.responseTimes) : 0;
  const maxResponseTime = results.responseTimes.length > 0 ? Math.max(...results.responseTimes) : 0;
  
  // Print results
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Successful: ${results.success} (${successRate}%)`);
  console.log(`Failed: ${results.failed}`);
  console.log(`Rate Limit Hit: ${results.rateLimitHit ? 'YES ⚠️' : 'NO ✅'}`);
  console.log('');
  console.log('Response Times:');
  console.log(`  Average: ${avgResponseTime}ms`);
  console.log(`  Min: ${minResponseTime}ms`);
  console.log(`  Max: ${maxResponseTime}ms`);
  console.log('');
  console.log('Status Codes:');
  Object.entries(results.statusCodes).forEach(([code, count]) => {
    console.log(`  ${code}: ${count} requests`);
  });
  
  if (results.errors.length > 0) {
    console.log('');
    console.log('Errors (first 5):');
    results.errors.slice(0, 5).forEach(error => {
      console.log(`  - ${error}`);
    });
    if (results.errors.length > 5) {
      console.log(`  ... and ${results.errors.length - 5} more`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
  
  // Recommendations
  console.log('💡 ANALYSIS:');
  if (results.rateLimitHit) {
    console.log('   ⚠️  Rate limit was hit. Consider:');
    console.log('      - Reducing requests per second');
    console.log('      - Implementing exponential backoff');
    console.log('      - Adding request queuing');
  } else if (results.success === totalRequests && totalRequests > 0) {
    console.log('   ✅ All requests succeeded!');
    console.log(`   ✅ API can handle at least ${TEST_CONFIG.requestsPerSecond} requests/second`);
    if (parseFloat(avgResponseTime) < 1000) {
      console.log('   ✅ Good response times');
    } else {
      console.log('   ⚠️  Response times are a bit slow');
    }
  } else if (results.success > 0) {
    console.log('   ⚠️  Some requests failed. Check errors above.');
  }
  
  console.log('\n' + '='.repeat(60));
}

// Run the test
console.log('🚀 Starting Cinetaro API Test...\n');
testCinetaro().catch(error => {
  console.error('\n❌ Test failed with error:', error);
  process.exit(1);
});

