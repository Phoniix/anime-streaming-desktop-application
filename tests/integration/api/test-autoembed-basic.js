// Basic Functionality Test Script for Autoembed API
import https from 'https';

const results = {
  autoembed: { success: 0, failed: 0, errors: [], rateLimitHit: false }
};

// Test configuration
const TEST_CONFIG = {
  requestsPerSecond: 2,
  totalRequests: 5,
  testAnime: 'Naruto',  // Test anime title
  testEpisode: 1,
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
        const duration = Number(end - start) / 1_000_000;
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data.substring(0, 500),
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

// Test Autoembed API
async function testAutoembed() {
  console.log('🚀 Starting Autoembed API Basic Test...');
  console.log('\n🧪 Testing Autoembed API...');
  console.log('\nConfiguration:');
  console.log(`  - Requests per second: ${TEST_CONFIG.requestsPerSecond}`);
  console.log(`  - Total requests: ${TEST_CONFIG.totalRequests}`);
  console.log(`  - Test anime: "${TEST_CONFIG.testAnime}"`);
  console.log(`  - Test episode: ${TEST_CONFIG.testEpisode}`);

  // Test different URL formats
  const testUrls = [
    `https://autoembed.cc/anime/${TEST_CONFIG.testAnime.toLowerCase().replace(/\s+/g, '-')}/${TEST_CONFIG.testEpisode}`,
    `https://autoembed.cc/anime/${encodeURIComponent(TEST_CONFIG.testAnime)}/${TEST_CONFIG.testEpisode}`,
    `https://autoembed.cc/api/anime?title=${encodeURIComponent(TEST_CONFIG.testAnime)}&episode=${TEST_CONFIG.testEpisode}`,
    `https://autoembed.cc/`,
  ];

  const responseTimes = [];

  for (let i = 0; i < testUrls.length; i++) {
    const url = testUrls[i];
    console.log(`\n============================================================`);
    console.log(`Testing URL ${i + 1}/${testUrls.length}: ${url}`);
    
    try {
      const result = await makeHttpsRequest(url);

      if (result.statusCode === 200) {
        results.autoembed.success++;
        responseTimes.push(result.duration);
        console.log(`✓ Success (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
        console.log(`  Content-Type: ${result.headers['content-type'] || 'N/A'}`);
        
        // Check if it's HTML (embed page) or JSON
        if (result.data.includes('<!DOCTYPE') || result.data.includes('<html')) {
          console.log(`  ✅ Returns HTML embed page`);
        } else {
          try {
            const json = JSON.parse(result.data);
            console.log(`  ✅ Returns JSON`);
            console.log(`  Response keys: ${Object.keys(json).join(', ')}`);
          } catch (e) {
            console.log(`  ⚠️  Response format unknown (first 200 chars): ${result.data.substring(0, 200)}`);
          }
        }
      } else if (result.statusCode === 429) {
        results.autoembed.rateLimitHit = true;
        results.autoembed.failed++;
        console.log(`⚠️  Rate limit hit (429)`);
        break;
      } else {
        results.autoembed.failed++;
        console.log(`❌ Failed (${result.statusCode})`);
      }

      if (i < testUrls.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 / TEST_CONFIG.requestsPerSecond));
      }
    } catch (error) {
      results.autoembed.failed++;
      results.autoembed.errors.push(`URL ${i + 1}: ${error.message}`);
      console.log(`❌ Error: ${error.message}`);
    }
  }

  console.log(`\n============================================================`);
  console.log(`📊 TEST RESULTS`);
  console.log(`============================================================`);
  console.log(`Total URLs Tested: ${testUrls.length}`);
  console.log(`Successful: ${results.autoembed.success} (${(results.autoembed.success / testUrls.length * 100).toFixed(2)}%)`);
  console.log(`Failed: ${results.autoembed.failed}`);
  console.log(`Rate Limit Hit: ${results.autoembed.rateLimitHit ? 'YES ❌' : 'NO ✅'}`);

  if (responseTimes.length > 0) {
    const avgTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    console.log(`\nResponse Times:`);
    console.log(`  Average: ${avgTime.toFixed(2)}ms`);
  }

  console.log(`\n============================================================`);
  console.log(`💡 ANALYSIS:`);
  if (results.autoembed.success > 0) {
    console.log('   ✅ Some endpoints are accessible!');
    console.log('   🎯 Ready for more detailed testing!');
  } else {
    console.log('   ❌ No accessible endpoints found.');
    console.log('   ⚠️  Autoembed may not support anime or may be down.');
  }
  console.log(`\n============================================================`);
}

testAutoembed().catch(console.error);

