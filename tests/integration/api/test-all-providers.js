// Test all Consumet providers to see which ones work
import http from 'http';
import https from 'https';

const CONSUMET_BASE_URL = process.env.CONSUMET_URL || 'http://localhost:3001';
const PROTOCOL = CONSUMET_BASE_URL.startsWith('https') ? https : http;
const TEST_ANIME = 'Naruto';

const PROVIDERS = [
  // Currently Working
  { id: 'hianime', route: 'hianime', infoFormat: 'query' },
  { id: 'animeunity', route: 'animeunity', infoFormat: 'query' },
  
  // Partially Working / To Test
  { id: 'animepahe', route: 'animepahe', infoFormat: 'path' },
  { id: 'animekai', route: 'animekai', infoFormat: 'path' },
  { id: 'animesaturn', route: 'animesaturn', infoFormat: 'path' },
  { id: 'kickassanime', route: 'kickassanime', infoFormat: 'path' },
  
  // Additional Providers to Test
  { id: 'gogoanime', route: 'gogoanime', infoFormat: 'path' },
  { id: 'zoro9', route: 'zoro9', infoFormat: 'path' },
  { id: 'aniwatch', route: 'aniwatch', infoFormat: 'path' },
  { id: 'marin', route: 'marin', infoFormat: 'path' },
  { id: '9anime', route: '9anime', infoFormat: 'path' },
  { id: 'animefox', route: 'animefox', infoFormat: 'path' },
  { id: 'animeindo', route: 'animeindo', infoFormat: 'path' },
  { id: 'animeonsen', route: 'animeonsen', infoFormat: 'path' },
  { id: 'animesuge', route: 'animesuge', infoFormat: 'path' },
  { id: 'animexin', route: 'animexin', infoFormat: 'path' },
  { id: 'animedao', route: 'animedao', infoFormat: 'path' },
  { id: 'animekisa', route: 'animekisa', infoFormat: 'path' },
  { id: 'bilibili', route: 'bilibili', infoFormat: 'path' },
  { id: 'crunchyroll', route: 'crunchyroll', infoFormat: 'path' },
];

async function makeRequest(url, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const req = PROTOCOL.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        const duration = Date.now() - start;
        try {
          const json = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            duration,
            data: json,
            success: res.statusCode === 200,
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            duration,
            data: data.substring(0, 200),
            success: false,
            error: 'Not JSON',
          });
        }
      });
    });

    req.on('error', (error) => {
      reject({ error: error.message, duration: Date.now() - start });
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      reject({ error: 'Timeout', duration: timeout });
    });
  });
}

async function testProvider(provider) {
  const results = {
    id: provider.id,
    route: provider.route,
    search: { success: false, duration: 0, error: null },
    info: { success: false, duration: 0, error: null, animeId: null },
    episodes: { success: false, duration: 0, error: null, count: 0 },
    watch: { success: false, duration: 0, error: null, sourcesCount: 0, episodeId: null },
    overall: { working: false, score: 0 },
  };

  try {
    // Test 1: Search
    console.log(`  🔍 Testing search...`);
    const searchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/${encodeURIComponent(TEST_ANIME)}`;
    const searchResult = await makeRequest(searchUrl);
    results.search.success = searchResult.success;
    results.search.duration = searchResult.duration;
    
    if (searchResult.success && searchResult.data) {
      if (searchResult.data.results && Array.isArray(searchResult.data.results) && searchResult.data.results.length > 0) {
        const animeId = searchResult.data.results[0].id;
        results.info.animeId = animeId;
        results.overall.score += 25;
        console.log(`    ✅ Search works (${searchResult.duration}ms) - Found: "${searchResult.data.results[0].title}"`);
        
        // Test 2: Info
        console.log(`  📋 Testing info...`);
        let infoUrl;
        if (provider.infoFormat === 'path') {
          infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info/${encodeURIComponent(animeId)}`;
        } else {
          infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info?id=${encodeURIComponent(animeId)}`;
        }
        
        const infoResult = await makeRequest(infoUrl);
        results.info.success = infoResult.success;
        results.info.duration = infoResult.duration;
        
        if (infoResult.success && infoResult.data) {
          results.overall.score += 25;
          console.log(`    ✅ Info works (${infoResult.duration}ms)`);
          
          // Test 3: Episodes
          if (infoResult.data.episodes && Array.isArray(infoResult.data.episodes) && infoResult.data.episodes.length > 0) {
            results.episodes.success = true;
            results.episodes.count = infoResult.data.episodes.length;
            const episodeId = infoResult.data.episodes[0].id;
            results.watch.episodeId = episodeId;
            results.overall.score += 25;
            console.log(`    ✅ Episodes found: ${infoResult.data.episodes.length} (${infoResult.duration}ms)`);
            
            // Test 4: Watch/Streaming
            console.log(`  🎬 Testing watch endpoint...`);
            const watchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/watch/${encodeURIComponent(episodeId)}`;
            const watchResult = await makeRequest(watchUrl);
            results.watch.success = watchResult.success;
            results.watch.duration = watchResult.duration;
            
            if (watchResult.success && watchResult.data && watchResult.data.sources) {
              results.watch.sourcesCount = watchResult.data.sources.length;
              results.overall.score += 25;
              console.log(`    ✅ Watch works (${watchResult.duration}ms) - ${watchResult.data.sources.length} sources`);
              results.overall.working = true;
            } else {
              console.log(`    ❌ Watch failed or no sources`);
            }
          } else {
            console.log(`    ❌ No episodes found`);
          }
        } else {
          console.log(`    ❌ Info failed: ${infoResult.statusCode}`);
          results.info.error = `HTTP ${infoResult.statusCode}`;
        }
      } else {
        console.log(`    ⚠️  Search succeeded but no results found`);
      }
    } else {
      console.log(`    ❌ Search failed: ${searchResult.statusCode}`);
      results.search.error = `HTTP ${searchResult.statusCode}`;
    }
  } catch (error) {
    console.log(`    ❌ Error: ${error.error || error.message}`);
    if (error.error === 'Timeout') {
      results.search.error = 'Timeout';
    }
  }

  return results;
}

async function runBasicTests() {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Consumet Provider Test Suite                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Base URL: ${CONSUMET_BASE_URL}`);
  console.log(`Test Anime: ${TEST_ANIME}`);
  console.log('');

  const allResults = [];

  for (const provider of PROVIDERS) {
    console.log(`\n🧪 Testing Provider: ${provider.id}`);
    console.log('═══════════════════════════════════════════════════════════');
    
    const result = await testProvider(provider);
    allResults.push(result);
    
    // Small delay between providers
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Summary
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Test Results Summary                                    ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');

  allResults.forEach((result) => {
    const status = result.overall.working ? '✅ WORKING' : '❌ FAILED';
    const score = `${result.overall.score}/100`;
    console.log(`${status} | ${result.id.padEnd(15)} | Score: ${score}`);
    
    if (result.overall.working) {
      console.log(`     Search: ${result.search.success ? '✅' : '❌'} (${result.search.duration}ms)`);
      console.log(`     Info: ${result.info.success ? '✅' : '❌'} (${result.info.duration}ms)`);
      console.log(`     Episodes: ${result.episodes.success ? '✅' : '❌'} (${result.episodes.count} found)`);
      console.log(`     Watch: ${result.watch.success ? '✅' : '❌'} (${result.watch.duration}ms, ${result.watch.sourcesCount} sources)`);
    } else {
      if (result.search.error) console.log(`     Search error: ${result.search.error}`);
      if (result.info.error) console.log(`     Info error: ${result.info.error}`);
      if (result.watch.error) console.log(`     Watch error: ${result.watch.error}`);
    }
    console.log('');
  });

  const workingProviders = allResults.filter(r => r.overall.working);
  console.log(`\n📊 Summary: ${workingProviders.length}/${PROVIDERS.length} providers fully working`);
  
  if (workingProviders.length > 0) {
    console.log('\n✅ Recommended Providers (in priority order):');
    workingProviders.forEach((result, index) => {
      const avgDuration = (
        result.search.duration + 
        result.info.duration + 
        (result.watch.duration || 0)
      ) / 3;
      console.log(`   ${index + 1}. ${result.id} (avg: ${avgDuration.toFixed(0)}ms, ${result.watch.sourcesCount} sources)`);
    });
  }

  return allResults;
}

// Run basic tests first
const basicResults = await runBasicTests();

// Now run slightly aggressive tests on working providers
console.log('');
console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║   Aggressive Tests (on working providers)                 ║');
console.log('╚═══════════════════════════════════════════════════════════╝');

const workingProviders = basicResults.filter(r => r.overall.working);

if (workingProviders.length === 0) {
  console.log('\n⚠️  No working providers found. Skipping aggressive tests.');
  process.exit(1);
}

async function runAggressiveTest(provider) {
  console.log(`\n🚀 Aggressive Test: ${provider.id}`);
  console.log('═══════════════════════════════════════════════════════════');

  const stats = {
    total: 0,
    success: 0,
    failed: 0,
    durations: [],
    errors: [],
  };

  // Test: 10 rapid requests to watch endpoint
  const requests = 10;
  const episodeId = provider.watch.episodeId;
  
  if (!episodeId) {
    console.log('  ⚠️  No episode ID available, skipping aggressive test');
    return stats;
  }

  console.log(`  Testing ${requests} rapid requests to watch endpoint...`);

  const promises = [];
  for (let i = 0; i < requests; i++) {
    const promise = (async () => {
      try {
        const watchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/watch/${encodeURIComponent(episodeId)}`;
        const result = await makeRequest(watchUrl, 30000);
        stats.total++;
        
        if (result.success && result.data && result.data.sources) {
          stats.success++;
          stats.durations.push(result.duration);
        } else {
          stats.failed++;
          stats.errors.push(`Request ${i + 1}: HTTP ${result.statusCode}`);
        }
      } catch (error) {
        stats.total++;
        stats.failed++;
        stats.errors.push(`Request ${i + 1}: ${error.error || error.message}`);
      }
    })();

    promises.push(promise);
    
    // Very small delay between requests
    if (i < requests - 1) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  await Promise.all(promises);

  const successRate = ((stats.success / stats.total) * 100).toFixed(1);
  const avgDuration = stats.durations.length > 0
    ? (stats.durations.reduce((a, b) => a + b, 0) / stats.durations.length).toFixed(0)
    : 'N/A';
  const minDuration = stats.durations.length > 0 ? Math.min(...stats.durations).toFixed(0) : 'N/A';
  const maxDuration = stats.durations.length > 0 ? Math.max(...stats.durations).toFixed(0) : 'N/A';

  console.log(`  Results:`);
  console.log(`    Success Rate: ${successRate}% (${stats.success}/${stats.total})`);
  console.log(`    Avg Duration: ${avgDuration}ms`);
  console.log(`    Min/Max: ${minDuration}ms / ${maxDuration}ms`);
  
  if (stats.errors.length > 0 && stats.errors.length <= 5) {
    console.log(`    Errors: ${stats.errors.join(', ')}`);
  } else if (stats.errors.length > 5) {
    console.log(`    Errors: ${stats.errors.length} errors (too many to display)`);
  }

  return { ...stats, successRate, avgDuration, minDuration, maxDuration };
}

const aggressiveResults = [];

for (const provider of workingProviders) {
  const aggressiveResult = await runAggressiveTest(provider);
  aggressiveResults.push({
    providerId: provider.id,
    ...aggressiveResult,
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));
}

// Final summary
console.log('');
console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║   Final Recommendations                                    ║');
console.log('╚═══════════════════════════════════════════════════════════╝');

aggressiveResults
  .sort((a, b) => parseFloat(b.successRate) - parseFloat(a.successRate))
  .forEach((result, index) => {
    console.log(`${index + 1}. ${result.providerId}: ${result.successRate}% success, ${result.avgDuration}ms avg`);
  });

console.log('');
console.log('✅ All tests completed!');

