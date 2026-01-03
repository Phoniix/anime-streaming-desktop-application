// Isolated AnimeUnity Provider Test
// Tests each step of the AnimeUnity integration to identify where failures occur
import https from 'https';
import http from 'http';

const CONSUMET_BASE_URL = process.env.CONSUMET_URL || 'http://localhost:3001';
const PROTOCOL = CONSUMET_BASE_URL.startsWith('https') ? https : http;
const PROVIDER = 'animeunity';

// Test anime - try multiple queries that should work
const TEST_ANIME_QUERIES = ['SPY×FAMILY', 'SPYxFAMILY', 'Spy Family', 'spy family', 'Naruto'];
const TEST_ANIME_ID = null; // Will be discovered from search

async function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const req = PROTOCOL.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        const end = process.hrtime.bigint();
        const duration = Number(end - start) / 1_000_000;
        try {
          const json = JSON.parse(data);
          resolve({
            statusCode: res.statusCode,
            duration,
            data: json,
            success: res.statusCode === 200,
            rawData: data.substring(0, 500) // Keep first 500 chars for debugging
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            duration,
            data: null,
            rawData: data.substring(0, 500),
            success: false,
            error: 'Not JSON',
            parseError: e.message
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.setTimeout(options.timeout || 15000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

function printResult(testName, result, verbose = false) {
  console.log(`\n🧪 ${testName}`);
  console.log(`   Status: ${result.statusCode} | Duration: ${result.duration.toFixed(0)}ms`);
  
  if (result.success) {
    console.log(`   ✅ SUCCESS`);
  } else {
    console.log(`   ❌ FAILED`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
    if (result.parseError) {
      console.log(`   Parse Error: ${result.parseError}`);
    }
  }
  
  if (verbose && result.data) {
    console.log(`   Response data:`, JSON.stringify(result.data, null, 2).substring(0, 1000));
  }
  
  if (result.rawData && !result.success) {
    console.log(`   Raw response (first 300 chars): ${result.rawData.substring(0, 300)}`);
  }
  
  return result.success;
}

async function testAnimeUnity() {
  console.log('🔍 AnimeUnity Provider Isolation Test');
  console.log('============================================================');
  console.log(`Base URL: ${CONSUMET_BASE_URL}`);
  console.log(`Provider: ${PROVIDER}`);
  console.log(`Test Queries: ${TEST_ANIME_QUERIES.join(', ')}`);
  console.log('============================================================\n');

  let animeId = null;
  let animeInfo = null;
  let episodeId = null;
  let testResults = {
    search: false,
    info: false,
    episodeList: false,
    episodeId: false,
    streamingLinks: false
  };

  // Test 1: Health Check
  console.log('📡 STEP 0: Health Check');
  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/`);
    if (result.statusCode === 200) {
      console.log(`   ✅ API is operational (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (result.rawData && result.rawData.includes('Welcome')) {
        console.log('   (Root endpoint returns welcome message - this is normal)');
      }
    } else {
      console.log(`   ⚠️  API responded with status ${result.statusCode}`);
      console.log('   ❌ Consumet API may not be responding correctly. Make sure it\'s running.');
      return;
    }
  } catch (error) {
    console.log(`   ❌ Health check failed: ${error.message}`);
    console.log('   Make sure Consumet API is running on', CONSUMET_BASE_URL);
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 2: Search Anime (try multiple queries)
  console.log('\n📡 STEP 1: Search Anime');
  for (const query of TEST_ANIME_QUERIES) {
    try {
      const searchUrl = `${CONSUMET_BASE_URL}/anime/${PROVIDER}/${encodeURIComponent(query)}`;
      console.log(`   Trying query: "${query}"`);
      console.log(`   URL: ${searchUrl}`);
      const result = await makeRequest(searchUrl);
      
      if (result.success) {
        // Extract anime ID from search results
        let searchResults = [];
        if (result.data.results && Array.isArray(result.data.results)) {
          searchResults = result.data.results;
        } else if (Array.isArray(result.data)) {
          searchResults = result.data;
        } else if (result.data.id) {
          searchResults = [result.data];
        }
        
        if (searchResults.length > 0) {
          animeId = searchResults[0].id;
          console.log(`   ✅ Found anime: ${searchResults[0].title || 'N/A'}`);
          console.log(`   ✅ Anime ID: ${animeId}`);
          testResults.search = true;
          break; // Found one, stop trying
        } else {
          console.log(`   ⚠️  No results for "${query}"`);
        }
      } else {
        console.log(`   ❌ Search failed for "${query}": Status ${result.statusCode}`);
      }
    } catch (error) {
      console.log(`   ❌ Search failed for "${query}": ${error.message}`);
    }
    
    // Small delay between queries
    if (query !== TEST_ANIME_QUERIES[TEST_ANIME_QUERIES.length - 1]) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  if (!animeId) {
    console.log('\n❌ Cannot proceed without anime ID. All search queries failed.');
    console.log('   This suggests AnimeUnity search endpoint may have issues.');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 3: Get Anime Info
  console.log('\n📡 STEP 2: Get Anime Info');
  try {
    const infoUrl = `${CONSUMET_BASE_URL}/anime/${PROVIDER}/info?id=${encodeURIComponent(animeId)}`;
    console.log(`   URL: ${infoUrl}`);
    const result = await makeRequest(infoUrl, { timeout: 20000 });
    
    if (printResult('Anime Info', result, true)) {
      if (result.data && result.data.id) {
        animeInfo = result.data;
        console.log(`   ✅ Title: ${animeInfo.title || 'N/A'}`);
        console.log(`   ✅ Episodes in response: ${animeInfo.episodes ? animeInfo.episodes.length : 0}`);
        
        if (animeInfo.episodes && Array.isArray(animeInfo.episodes)) {
          console.log(`   ✅ Episode structure:`);
          if (animeInfo.episodes.length > 0) {
            const firstEp = animeInfo.episodes[0];
            console.log(`      First episode:`, JSON.stringify(firstEp, null, 2).substring(0, 300));
            if (animeInfo.episodes.length > 1) {
              const secondEp = animeInfo.episodes[1];
              console.log(`      Second episode:`, JSON.stringify(secondEp, null, 2).substring(0, 300));
            }
          }
        } else {
          console.log(`   ⚠️  No episodes array in response`);
          console.log(`   Response keys:`, Object.keys(animeInfo));
        }
        testResults.info = true;
      } else {
        console.log(`   ⚠️  Info response doesn't contain expected structure`);
        console.log(`   Response:`, JSON.stringify(result.data, null, 2).substring(0, 500));
      }
    }
  } catch (error) {
    console.log(`   ❌ Info fetch failed: ${error.message}`);
  }

  if (!animeInfo || !animeInfo.episodes || animeInfo.episodes.length === 0) {
    console.log('\n❌ Cannot proceed without episode list. Info endpoint failed or returned no episodes.');
    console.log('   This is likely where the problem occurs!');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 4: Extract Episode ID
  console.log('\n📡 STEP 3: Extract Episode ID for Episode 1');
  try {
    if (animeInfo.episodes && Array.isArray(animeInfo.episodes)) {
      // Try to find episode 1
      const episode1 = animeInfo.episodes.find(ep => ep.number === 1);
      
      if (episode1) {
        episodeId = episode1.id;
        console.log(`   ✅ Found episode 1 in list`);
        console.log(`   ✅ Episode ID: ${episodeId}`);
        console.log(`   Episode object:`, JSON.stringify(episode1, null, 2).substring(0, 400));
        testResults.episodeList = true;
        testResults.episodeId = true;
      } else {
        // Try by index
        if (animeInfo.episodes[0]) {
          episodeId = animeInfo.episodes[0].id;
          console.log(`   ⚠️  Episode 1 not found by number, using first episode in array`);
          console.log(`   Episode ID: ${episodeId}`);
          console.log(`   Episode object:`, JSON.stringify(animeInfo.episodes[0], null, 2).substring(0, 400));
          testResults.episodeList = true;
          testResults.episodeId = true;
        } else {
          console.log(`   ❌ No episodes found in list`);
        }
      }
    }
  } catch (error) {
    console.log(`   ❌ Episode ID extraction failed: ${error.message}`);
  }

  if (!episodeId) {
    console.log('\n❌ Cannot proceed without episode ID. Episode extraction failed.');
    console.log('   This could be a structure mismatch issue!');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 5: Get Streaming Links
  console.log('\n📡 STEP 4: Get Streaming Links');
  try {
    const watchUrl = `${CONSUMET_BASE_URL}/anime/${PROVIDER}/watch/${encodeURIComponent(episodeId)}`;
    console.log(`   URL: ${watchUrl}`);
    const result = await makeRequest(watchUrl, { timeout: 20000 });
    
    if (printResult('Streaming Links', result, true)) {
      if (result.data && result.data.sources && Array.isArray(result.data.sources)) {
        console.log(`   ✅ Found ${result.data.sources.length} video sources`);
        result.data.sources.forEach((source, index) => {
          const type = source.isM3U8 ? 'HLS' : source.url.includes('.mpd') ? 'DASH' : 'MP4';
          console.log(`      Source ${index + 1}: Quality=${source.quality || 'auto'}, Type=${type}`);
          if (index === 0) {
            console.log(`      URL preview: ${source.url.substring(0, 100)}...`);
          }
        });
        testResults.streamingLinks = true;
      } else {
        console.log(`   ⚠️  No sources array in response`);
        console.log(`   Response structure:`, JSON.stringify(result.data, null, 2).substring(0, 500));
      }
    }
  } catch (error) {
    console.log(`   ❌ Streaming links fetch failed: ${error.message}`);
  }

  // Summary
  console.log('\n============================================================');
  console.log('📊 TEST SUMMARY');
  console.log('============================================================');
  console.log(`Search:           ${testResults.search ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Anime Info:       ${testResults.info ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Episode List:     ${testResults.episodeList ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Episode ID:       ${testResults.episodeId ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Streaming Links:  ${testResults.streamingLinks ? '✅ PASS' : '❌ FAIL'}`);
  console.log('============================================================\n');

  // Diagnosis
  if (!testResults.search) {
    console.log('🔍 DIAGNOSIS: Search endpoint is failing');
    console.log('   → Check if AnimeUnity provider is available in Consumet');
  } else if (!testResults.info) {
    console.log('🔍 DIAGNOSIS: Info endpoint is failing (MOST LIKELY ISSUE)');
    console.log('   → This is where the infinite loading occurs in the app');
    console.log('   → AnimeUnity info endpoint may be timing out or returning errors');
    console.log('   → Check Consumet API logs for AnimeUnity info endpoint errors');
  } else if (!testResults.episodeList || !testResults.episodeId) {
    console.log('🔍 DIAGNOSIS: Episode structure mismatch');
    console.log('   → Info endpoint works but episodes array structure is unexpected');
    console.log('   → Check episode object structure vs what code expects');
  } else if (!testResults.streamingLinks) {
    console.log('🔍 DIAGNOSIS: Watch endpoint is failing');
    console.log('   → Episode ID extraction works but watch endpoint fails');
  } else {
    console.log('🎉 All tests passed! AnimeUnity should work in the app.');
    console.log('   If app still shows infinite loading, check:');
    console.log('   → Caching logic in ConsumetService.ts');
    console.log('   → Error handling in WatchPage.tsx');
    console.log('   → State management in StreamingService.ts');
  }
  
  console.log('\n');
}

testAnimeUnity().catch(console.error);

