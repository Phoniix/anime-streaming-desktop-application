// Test Consumet API running locally
import https from 'https';
import http from 'http';

const CONSUMET_BASE_URL = process.env.CONSUMET_URL || 'http://localhost:3001';
const PROTOCOL = CONSUMET_BASE_URL.startsWith('https') ? https : http;

async function makeRequest(url) {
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
            success: res.statusCode === 200
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            duration,
            data: data.substring(0, 200),
            success: false,
            error: 'Not JSON'
          });
        }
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

async function testConsumet() {
  console.log('🚀 Testing Consumet API (Local)');
  console.log('============================================================');
  console.log(`Base URL: ${CONSUMET_BASE_URL}`);
  console.log('');

  // Test 1: Health check / root endpoint
  console.log('🧪 Test 1: Health Check');
  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/`);
    if (result.success) {
      console.log(`   ✅ API is running (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (result.data && typeof result.data === 'object') {
        console.log(`   Response keys: ${Object.keys(result.data).join(', ')}`);
      }
    } else {
      console.log(`   ⚠️  API responded but not 200 (${result.statusCode})`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    console.log('');
    console.log('   💡 Make sure Consumet API is running:');
    console.log('      cd ../consumet-api');
    console.log('      npm start');
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 2: Search anime
  console.log('');
  console.log('🧪 Test 2: Search Anime (Naruto)');
  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/anime/gogoanime/Naruto`);
    if (result.success) {
      console.log(`   ✅ Search successful (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (Array.isArray(result.data.results) && result.data.results.length > 0) {
        console.log(`   Found ${result.data.results.length} results`);
        const first = result.data.results[0];
        console.log(`   First result: ${first.title || 'N/A'} (ID: ${first.id || 'N/A'})`);
      } else if (result.data.id) {
        console.log(`   Direct result: ${result.data.title || 'N/A'} (ID: ${result.data.id})`);
      }
    } else {
      console.log(`   ❌ Search failed (${result.statusCode})`);
      console.log(`   Response: ${JSON.stringify(result.data).substring(0, 200)}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 3: Get anime info (if we got an ID from search)
  console.log('');
  console.log('🧪 Test 3: Get Anime Info');
  console.log('   (Using a known anime ID: naruto)');
  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/anime/gogoanime/info/naruto`);
    if (result.success) {
      console.log(`   ✅ Info retrieved (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (result.data.title) {
        console.log(`   Title: ${result.data.title}`);
        console.log(`   Episodes: ${result.data.totalEpisodes || 'N/A'}`);
        console.log(`   Status: ${result.data.status || 'N/A'}`);
      }
    } else {
      console.log(`   ❌ Info retrieval failed (${result.statusCode})`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 4: Get episodes
  console.log('');
  console.log('🧪 Test 4: Get Episodes');
  console.log('   (Using anime ID: naruto)');
  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/anime/gogoanime/episodes/naruto`);
    if (result.success) {
      console.log(`   ✅ Episodes retrieved (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (Array.isArray(result.data)) {
        console.log(`   Found ${result.data.length} episodes`);
        if (result.data.length > 0) {
          const firstEp = result.data[0];
          console.log(`   First episode: ${firstEp.id || firstEp.episodeId || 'N/A'}`);
        }
      }
    } else {
      console.log(`   ❌ Episodes retrieval failed (${result.statusCode})`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test 5: Get streaming links (if we have an episode ID)
  console.log('');
  console.log('🧪 Test 5: Get Streaming Links');
  console.log('   (This will test if we can get actual video URLs)');
  let episodeId = 'naruto-episode-1';
  
  // Try to get episode ID from previous test if available
  // We'll use a simple default, but in a real scenario we'd reuse Test 4's result
  console.log(`   Using episode ID: ${episodeId}`);
  console.log(`   (In production, this would use the episode ID from the episodes list)`);

  try {
    const result = await makeRequest(`${CONSUMET_BASE_URL}/anime/gogoanime/watch/${episodeId}`);
    if (result.success) {
      console.log(`   ✅ Streaming links retrieved (${result.statusCode}) - ${result.duration.toFixed(0)}ms`);
      if (result.data.sources && Array.isArray(result.data.sources)) {
        console.log(`   Found ${result.data.sources.length} video sources:`);
        result.data.sources.forEach((source, index) => {
          const type = source.isM3U8 ? 'HLS (m3u8)' : 'MP4';
          console.log(`     Source ${index + 1}: Quality=${source.quality || 'auto'}, Type=${type}`);
          if (index === 0) {
            console.log(`     URL preview: ${source.url.substring(0, 100)}...`);
          }
        });
      }
      if (result.data.subtitles && Array.isArray(result.data.subtitles)) {
        console.log(`   Found ${result.data.subtitles.length} subtitle tracks`);
      }
      if (result.data.headers) {
        console.log(`   Headers provided: ${Object.keys(result.data.headers).join(', ')}`);
      }
    } else {
      console.log(`   ❌ Streaming links retrieval failed (${result.statusCode})`);
      console.log(`   Response: ${JSON.stringify(result.data).substring(0, 200)}`);
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }

  console.log('');
  console.log('============================================================');
  console.log('📊 SUMMARY');
  console.log('============================================================');
  console.log('✅ All connectivity tests completed');
  console.log('');
  console.log('💡 Next Steps:');
  console.log('   1. If all tests passed, Consumet is ready for integration');
  console.log('   2. Verify streaming URLs are accessible');
  console.log('   3. Test in the app UI at /test/consumet');
  console.log('============================================================');
}

testConsumet().catch(console.error);

