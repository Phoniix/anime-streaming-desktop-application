// Test the endpoints mentioned in documentation
import https from 'https';

async function testEndpoint(url, description) {
  return new Promise((resolve) => {
    console.log(`\n🧪 Testing: ${description}`);
    console.log(`   URL: ${url}`);
    
    const req = https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`   Status: ${res.statusCode}`);
        console.log(`   Content-Type: ${res.headers['content-type'] || 'N/A'}`);
        console.log(`   Content-Length: ${data.length} bytes`);
        
        // Try to parse as JSON
        try {
          const json = JSON.parse(data);
          console.log(`   ✅ Valid JSON response`);
          console.log(`   Response type: ${Array.isArray(json) ? 'Array' : typeof json}`);
          if (Array.isArray(json)) {
            console.log(`   Array length: ${json.length}`);
            if (json.length > 0) {
              console.log(`   First item keys: ${Object.keys(json[0]).join(', ')}`);
              console.log(`   Sample: ${JSON.stringify(json[0]).substring(0, 150)}...`);
            }
          } else if (typeof json === 'object') {
            console.log(`   Object keys: ${Object.keys(json).join(', ')}`);
            console.log(`   Sample: ${JSON.stringify(json).substring(0, 150)}...`);
          }
          resolve({ success: true, statusCode: res.statusCode, data: json });
        } catch (e) {
          const preview = data.substring(0, 300);
          if (preview.includes('<html') || preview.includes('<!DOCTYPE')) {
            console.log(`   ⚠️  HTML response (likely redirect/error page)`);
          } else {
            console.log(`   ⚠️  Not JSON (first 200 chars): ${preview}`);
          }
          resolve({ success: false, statusCode: res.statusCode, data: preview });
        }
      });
    });

    req.on('error', (error) => {
      console.log(`   ❌ Error: ${error.message}`);
      resolve({ success: false, error: error.message });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      console.log(`   ❌ Timeout`);
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

async function runEndpointTests() {
  console.log('🚀 AnimeAPI.skin Endpoint Testing (Documentation Endpoints)');
  console.log('============================================================');

  const endpoints = [
    {
      url: 'https://animeapi.skin/trending',
      desc: 'Trending anime endpoint'
    },
    {
      url: 'https://animeapi.skin/new?page=1',
      desc: 'New anime endpoint (page 1)'
    },
    {
      url: 'https://animeapi.skin/search?q=Naruto&page=1',
      desc: 'Search endpoint (Naruto)'
    },
    {
      url: 'https://animeapi.skin/search?q=One%20Piece&page=1',
      desc: 'Search endpoint (One Piece)'
    },
    {
      url: 'https://animeapi.skin/episodes?title=Naruto',
      desc: 'Episodes endpoint (Naruto)'
    },
  ];

  const results = [];
  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.url, endpoint.desc);
    results.push({ ...endpoint, result });
    await new Promise(resolve => setTimeout(resolve, 1500)); // Delay between tests
  }

  console.log('\n============================================================');
  console.log('📊 SUMMARY');
  console.log('============================================================');
  
  const workingEndpoints = results.filter(r => r.result.success && r.result.statusCode === 200);
  if (workingEndpoints.length > 0) {
    console.log('✅ Working endpoints:');
    workingEndpoints.forEach(r => {
      console.log(`   - ${r.desc}`);
      console.log(`     URL: ${r.url}`);
    });
    console.log('\n🎯 Ready for rate limit testing!');
  } else {
    console.log('❌ No working endpoints found');
    console.log('\n⚠️  AnimeAPI.skin appears to be:');
    console.log('   - Down or no longer available');
    console.log('   - Changed endpoint structure');
    console.log('   - Requires authentication/API key');
    console.log('   - Domain is parked/redirecting');
    console.log('\n💡 Recommendation: Look for alternative streaming APIs');
  }
  
  console.log('============================================================');
}

runEndpointTests().catch(console.error);

