// AnimeAPI.skin Rate Limit Discovery Test
import https from 'https';

const TEST_URL = "https://animeapi.skin/api/search?q=Naruto";
const TEST_RATES = [2, 5, 10, 15, 20]; // Requests per second to test
const REQUESTS_PER_TEST = 20; // Number of requests for each rate test

// Helper to make HTTPS request
function makeHttpsRequest(url) {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const req = https.get(url, (res) => {
      res.resume(); // Consume response data to free up memory
      res.on('end', () => {
        const end = process.hrtime.bigint();
        const duration = Number(end - start) / 1_000_000; // Convert to milliseconds
        resolve({ statusCode: res.statusCode, duration });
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

async function runRateTest(rate) {
  let success = 0;
  let failed = 0;
  let totalResponseTime = 0;
  let rateLimitHit = false;

  const interval = 1000 / rate; // Delay between requests in ms

  for (let i = 0; i < REQUESTS_PER_TEST; i++) {
    const startTime = Date.now();
    try {
      const result = await makeHttpsRequest(TEST_URL);
      totalResponseTime += result.duration;

      if (result.statusCode === 200) {
        success++;
      } else if (result.statusCode === 429) {
        rateLimitHit = true;
        failed++;
        break; // Stop on first rate limit hit
      } else {
        failed++;
      }
    } catch (error) {
      failed++;
    }

    const endTime = Date.now();
    const elapsed = endTime - startTime;
    const remainingDelay = interval - elapsed;

    if (remainingDelay > 0 && i < REQUESTS_PER_TEST - 1) {
      await new Promise(resolve => setTimeout(resolve, remainingDelay));
    }
  }

  return {
    rate,
    success,
    failed,
    avgTime: success > 0 ? totalResponseTime / success : 0,
    rateLimitHit,
  };
}

async function runTests() {
  console.log('🚀 AnimeAPI.skin Rate Limit Discovery Test');
  console.log('============================================================');
  console.log(`Testing URL: ${TEST_URL}`);
  console.log(`Requests per test: ${REQUESTS_PER_TEST}\n`);

  const allResults = [];

  for (const rate of TEST_RATES) {
    console.log(`🧪 Testing ${rate} req/sec...`);
    const result = await runRateTest(rate);
    allResults.push(result);
    console.log(`  Results: ${result.success}/${REQUESTS_PER_TEST} successful (${(result.success / REQUESTS_PER_TEST * 100).toFixed(2)}%)`);
    console.log(`  Avg response time: ${result.avgTime.toFixed(2)}ms\n`);
    
    // Small delay between test rates
    if (rate !== TEST_RATES[TEST_RATES.length - 1]) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.log('============================================================');
  console.log('📊 SUMMARY');
  console.log('============================================================');
  allResults.forEach(res => {
    console.log(`${res.rateLimitHit ? '❌' : '✅'} ${res.rate} req/sec: ${res.success}/${REQUESTS_PER_TEST} (${(res.success / REQUESTS_PER_TEST * 100).toFixed(2)}%) - ${res.avgTime.toFixed(2)}ms avg`);
  });

  const highestSafeRate = allResults.reduce((maxRate, current) => {
    if (!current.rateLimitHit && current.success === REQUESTS_PER_TEST) {
      return Math.max(maxRate, current.rate);
    }
    return maxRate;
  }, 0);

  console.log('\n✅ Highest safe rate:', highestSafeRate, 'req/sec');
  console.log('   Recommendation: Use', (highestSafeRate * 0.8).toFixed(0), 'req/sec for safety margin');
  console.log('============================================================');
}

runTests().catch(console.error);

