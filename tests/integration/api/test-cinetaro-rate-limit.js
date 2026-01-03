// Cinetaro API Rate Limit Discovery Test
import https from 'https';

const results = [];

// Test different request rates
const TEST_RATES = [
  { rate: 5, label: '5 req/sec (baseline)' },
  { rate: 10, label: '10 req/sec' },
  { rate: 20, label: '20 req/sec' },
  { rate: 30, label: '30 req/sec' },
  { rate: 50, label: '50 req/sec' },
];

const REQUESTS_PER_TEST = 30;

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    const req = https.get(url, (res) => {
      const responseTime = Date.now() - startTime;
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          responseTime,
          headers: res.headers
        });
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
  });
}

async function testRate(rate, label) {
  console.log(`\n🧪 Testing ${label}...`);
  
  const baseUrl = 'https://api.cinetaro.buzz/anime/1/1/1/sub';
  let success = 0;
  let failed = 0;
  let rateLimitHit = false;
  const responseTimes = [];
  
  for (let i = 0; i < REQUESTS_PER_TEST; i++) {
    try {
      const result = await makeRequest(baseUrl);
      responseTimes.push(result.responseTime);
      
      if (result.statusCode === 200) {
        success++;
      } else if (result.statusCode === 429) {
        rateLimitHit = true;
        failed++;
        console.log(`  ⚠️  Rate limit hit at request ${i + 1}`);
        break;
      } else {
        failed++;
      }
      
      // Wait between requests based on rate
      if (i < REQUESTS_PER_TEST - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 / rate));
      }
    } catch (error) {
      failed++;
      if (i < 3) {
        console.log(`  ✗ Request ${i + 1} error: ${error.message}`);
      }
    }
  }
  
  const avgResponseTime = responseTimes.length > 0
    ? (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(2)
    : 0;
  
  const result = {
    rate,
    label,
    success,
    failed,
    rateLimitHit,
    avgResponseTime: parseFloat(avgResponseTime),
    successRate: ((success / REQUESTS_PER_TEST) * 100).toFixed(2)
  };
  
  results.push(result);
  
  console.log(`  Results: ${success}/${REQUESTS_PER_TEST} successful (${result.successRate}%)`);
  console.log(`  Avg response time: ${avgResponseTime}ms`);
  if (rateLimitHit) {
    console.log(`  ⚠️  RATE LIMIT HIT`);
  }
  
  return rateLimitHit;
}

async function runTests() {
  console.log('🚀 Cinetaro API Rate Limit Discovery Test');
  console.log('='.repeat(60));
  console.log(`Testing URL: https://api.cinetaro.buzz/anime/1/1/1/sub`);
  console.log(`Requests per test: ${REQUESTS_PER_TEST}`);
  
  for (const test of TEST_RATES) {
    const hitLimit = await testRate(test.rate, test.label);
    
    // If we hit the limit, stop testing higher rates
    if (hitLimit) {
      console.log(`\n⚠️  Rate limit detected at ${test.rate} req/sec`);
      console.log(`   Safe rate is likely: ${Math.max(1, test.rate - 5)} req/sec`);
      break;
    }
    
    // Small delay between test batches
    if (test.rate < TEST_RATES[TEST_RATES.length - 1].rate) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  
  results.forEach(result => {
    const status = result.rateLimitHit ? '⚠️  LIMIT' : '✅ OK';
    console.log(`${status} ${result.label}: ${result.success}/${REQUESTS_PER_TEST} (${result.successRate}%) - ${result.avgResponseTime}ms avg`);
  });
  
  // Find the highest safe rate
  const safeRate = results
    .filter(r => !r.rateLimitHit)
    .sort((a, b) => b.rate - a.rate)[0];
  
  if (safeRate) {
    console.log(`\n✅ Highest safe rate: ${safeRate.rate} req/sec`);
    console.log(`   Recommendation: Use ${Math.floor(safeRate.rate * 0.8)} req/sec for safety margin`);
  } else {
    console.log(`\n⚠️  All tested rates hit limits. Use conservative rate (1-2 req/sec)`);
  }
  
  console.log('='.repeat(60));
}

runTests().catch(error => {
  console.error('\n❌ Test failed:', error);
  process.exit(1);
});

