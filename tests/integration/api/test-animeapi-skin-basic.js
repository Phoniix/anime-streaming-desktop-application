// Basic Functionality Test Script for AnimeAPI.skin
import https from 'https';

const results = {
  animeapi: { success: 0, failed: 0, errors: [], rateLimitHit: false }
};

// Test configuration
const TEST_CONFIG = {
  requestsPerSecond: 2,  // Start conservative
  totalRequests: 10,      // Small number for basic test
  testQuery: 'Naruto',   // Test search query
};

// Helper to make HTTPS request
function makeHttpsRequest(url) {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const req = https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        const end = process.hrtime.bigint();
        const duration = Number(end - start) / 1_000_000; // Convert to milliseconds
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data.substring(0, 500), // First 500 chars
          duration: duration
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

// Test AnimeAPI.skin
async function testAnimeAPI() {
  console.log('🚀 Starting AnimeAPI.skin Basic Test...');
  console.log('\n🧪 Testing AnimeAPI.skin...');
  console.log('\nConfiguration:');
  console.log(`  - Requests per second: ${TEST_CONFIG.requestsPerSecond}`);
  console.log(`  - Total requests: ${TEST_CONFIG.totalRequests}`);
  console.log(`  - Test query: "${TEST_CONFIG.testQuery}"`);

  const baseUrl = `https://animeapi.skin/api/search?q=${encodeURIComponent(TEST_CONFIG.testQuery)}`;
  console.log(`\nTesting URL: ${baseUrl}\n`);

  const responseTimes = [];
  let firstResponse = null;

  for (let i = 0; i < TEST_CONFIG.totalRequests; i++) {
    try {
      const result = await makeHttpsRequest(baseUrl);

      if (result.statusCode === 200) {
        results.animeapi.success++;
        responseTimes.push(result.duration);
        
        if (i === 0) {
          firstResponse = result;
          console.log(`============================================================`);
          console.log(`✓ Request ${i + 1}: Success (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
          
          // Try to parse JSON response
          try {
            const jsonData = JSON.parse(result.data);
            console.log(`  Response type: ${Array.isArray(jsonData) ? 'Array' : typeof jsonData}`);
            if (Array.isArray(jsonData) && jsonData.length > 0) {
              console.log(`  Results found: ${jsonData.length}`);
              console.log(`  First result: ${JSON.stringify(jsonData[0]).substring(0, 200)}...`);
            } else if (typeof jsonData === 'object') {
              console.log(`  Response keys: ${Object.keys(jsonData).join(', ')}`);
            }
          } catch (e) {
            console.log(`  Response is not JSON (first 200 chars): ${result.data.substring(0, 200)}`);
          }
        }
      } else if (result.statusCode === 429) {
        results.animeapi.rateLimitHit = true;
        results.animeapi.failed++;
        results.animeapi.errors.push(`Request ${i + 1}: Rate limit hit (429)`);
        console.log(`⚠️  Rate limit hit at request ${i + 1} (429)`);
        break;
      } else {
        results.animeapi.failed++;
        results.animeapi.errors.push(`Request ${i + 1}: ${result.statusCode}`);
        console.log(`❌ Request ${i + 1}: Failed (${result.statusCode})`);
      }

      // Rate limiting: wait between requests
      if (i < TEST_CONFIG.totalRequests - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 / TEST_CONFIG.requestsPerSecond));
      }

      if ((i + 1) % 5 === 0) {
        console.log(`  Progress: ${i + 1}/${TEST_CONFIG.totalRequests} requests completed`);
      }
    } catch (error) {
      results.animeapi.failed++;
      results.animeapi.errors.push(`Request ${i + 1}: ${error.message}`);
      console.log(`❌ Request ${i + 1}: Error - ${error.message}`);
    }
  }

  console.log(`\n============================================================`);
  console.log(`📊 TEST RESULTS`);
  console.log(`============================================================`);
  console.log(`Total Requests: ${TEST_CONFIG.totalRequests}`);
  console.log(`Successful: ${results.animeapi.success} (${(results.animeapi.success / TEST_CONFIG.totalRequests * 100).toFixed(2)}%)`);
  console.log(`Failed: ${results.animeapi.failed}`);
  console.log(`Rate Limit Hit: ${results.animeapi.rateLimitHit ? 'YES ❌' : 'NO ✅'}`);

  if (responseTimes.length > 0) {
    const avgTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    const minTime = Math.min(...responseTimes);
    const maxTime = Math.max(...responseTimes);
    console.log('\nResponse Times:');
    console.log(`  Average: ${avgTime.toFixed(2)}ms`);
    console.log(`  Min: ${minTime.toFixed(0)}ms`);
    console.log(`  Max: ${maxTime.toFixed(0)}ms`);
  }

  const statusCodes = {};
  results.animeapi.errors.forEach(err => {
    const match = err.match(/\((\d{3})\)/);
    if (match) {
      const code = parseInt(match[1], 10);
      statusCodes[code] = (statusCodes[code] || 0) + 1;
    }
  });
  if (results.animeapi.success > 0) {
    statusCodes[200] = (statusCodes[200] || 0) + results.animeapi.success;
  }
  if (Object.keys(statusCodes).length > 0) {
    console.log('\nStatus Codes:');
    for (const code in statusCodes) {
      console.log(`  ${code}: ${statusCodes[code]} requests`);
    }
  }

  console.log(`\n============================================================`);
  console.log(`💡 ANALYSIS:`);
  if (results.animeapi.failed === 0) {
    console.log('   ✅ All requests succeeded!');
    console.log(`   ✅ API can handle at least ${TEST_CONFIG.requestsPerSecond} requests/second`);
    console.log('   ✅ Good response times');
    console.log('\n   🎯 Ready for aggressive rate limit testing!');
  } else {
    console.log('   ❌ Some requests failed. Check errors above.');
    console.log('   ⚠️  May not be suitable for integration.');
  }
  console.log(`\n============================================================`);
}

testAnimeAPI().catch(console.error);

