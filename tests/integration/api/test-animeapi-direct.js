// Direct testing of AnimeAPI.skin to check actual endpoints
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
        
        // Try to parse as JSON
        try {
          const json = JSON.parse(data);
          console.log(`   ✅ Valid JSON response`);
          console.log(`   Response type: ${Array.isArray(json) ? 'Array' : typeof json}`);
          if (Array.isArray(json)) {
            console.log(`   Array length: ${json.length}`);
            if (json.length > 0) {
              console.log(`   First item keys: ${Object.keys(json[0]).join(', ')}`);
            }
          } else if (typeof json === 'object') {
            console.log(`   Object keys: ${Object.keys(json).join(', ')}`);
          }
          resolve({ success: true, statusCode: res.statusCode, data: json });
        } catch (e) {
          console.log(`   ⚠️  Not JSON (first 200 chars): ${data.substring(0, 200)}`);
          resolve({ success: false, statusCode: res.statusCode, data: data.substring(0, 500) });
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

async function runDirectTests() {
  console.log('🚀 AnimeAPI.skin Direct Endpoint Testing');
  console.log('============================================================');

  const endpoints = [
    {
      url: 'https://animeapi.skin/api/search?q=Naruto',
      desc: 'Search endpoint (original)'
    },
    {
      url: 'https://animeapi.skin/api/search',
      desc: 'Search endpoint (no query)'
    },
    {
      url: 'https://animeapi.skin/',
      desc: 'Root domain'
    },
    {
      url: 'https://animeapi.skin/api',
      desc: 'API root'
    },
    {
      url: 'https://animeapi.skin/api/anime?q=Naruto',
      desc: 'Alternative anime endpoint'
    },
  ];

  const results = [];
  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.url, endpoint.desc);
    results.push({ ...endpoint, result });
    await new Promise(resolve => setTimeout(resolve, 1000)); // Delay between tests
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
  } else {
    console.log('❌ No working endpoints found');
    console.log('\n⚠️  AnimeAPI.skin may be:');
    console.log('   - Down or no longer available');
    console.log('   - Changed endpoint structure');
    console.log('   - Requires authentication');
    console.log('   - Domain is parked/redirecting');
  }
  
  console.log('============================================================');
}

runDirectTests().catch(console.error);

