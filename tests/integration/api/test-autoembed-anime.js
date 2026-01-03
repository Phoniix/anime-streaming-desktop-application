// Test Autoembed anime subdomain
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
        
        if (res.statusCode === 200) {
          const html = data.toString();
          if (html.includes('<!DOCTYPE') || html.includes('<html')) {
            console.log(`   ✅ Returns HTML page`);
            
            // Look for embed URLs or iframe sources
            const iframeMatches = html.match(/<iframe[^>]+src=["']([^"']+)["']/gi);
            if (iframeMatches) {
              console.log(`   🎬 Found iframe sources:`);
              iframeMatches.slice(0, 3).forEach((match, i) => {
                const srcMatch = match.match(/src=["']([^"']+)["']/i);
                if (srcMatch) {
                  console.log(`      ${i + 1}. ${srcMatch[1]}`);
                }
              });
            }
            
            // Look for video player references
            if (html.includes('video') || html.includes('player') || html.includes('embed')) {
              console.log(`   ✅ Page contains video/player/embed references`);
            }
          } else {
            try {
              const json = JSON.parse(data);
              console.log(`   ✅ Returns JSON`);
              console.log(`   Response keys: ${Object.keys(json).join(', ')}`);
            } catch (e) {
              console.log(`   ⚠️  Unknown format`);
            }
          }
        } else {
          console.log(`   ❌ Status ${res.statusCode}`);
        }
        
        resolve({ success: res.statusCode === 200, statusCode: res.statusCode });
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

async function testAutoembedAnime() {
  console.log('🚀 Autoembed Anime Subdomain Testing');
  console.log('============================================================');
  console.log('Testing watch-anime.autoembed.cc subdomain...\n');

  const endpoints = [
    { url: 'https://watch-anime.autoembed.cc/', desc: 'Anime subdomain root' },
    { url: 'https://watch-anime.autoembed.cc/naruto', desc: 'Naruto (slug format)' },
    { url: 'https://watch-anime.autoembed.cc/naruto-episode-1', desc: 'Naruto episode 1 (slug format)' },
    { url: 'https://watch-anime.autoembed.cc/anime/naruto', desc: 'Anime/Naruto path' },
    { url: 'https://watch-anime.autoembed.cc/anime/naruto/1', desc: 'Anime/Naruto/Episode path' },
    { url: 'https://watch-anime.autoembed.cc/api/search?q=Naruto', desc: 'Search API' },
  ];

  const results = [];
  for (const endpoint of endpoints) {
    const result = await testEndpoint(endpoint.url, endpoint.desc);
    results.push({ ...endpoint, result });
    await new Promise(resolve => setTimeout(resolve, 1500));
  }

  console.log('\n============================================================');
  console.log('📊 SUMMARY');
  console.log('============================================================');
  
  const workingEndpoints = results.filter(r => r.result.success);
  if (workingEndpoints.length > 0) {
    console.log('✅ Working endpoints:');
    workingEndpoints.forEach(r => {
      console.log(`   - ${r.desc}`);
      console.log(`     URL: ${r.url}`);
    });
    console.log('\n🎯 Ready for detailed testing!');
  } else {
    console.log('❌ No working endpoints found on anime subdomain');
    console.log('\n💡 USER ACTION NEEDED:');
    console.log('   Please visit https://watch-anime.autoembed.cc in your browser');
    console.log('   and check:');
    console.log('   1. Does the site load?');
    console.log('   2. What is the URL format for watching anime?');
    console.log('   3. Is there documentation or examples?');
  }
  
  console.log('============================================================');
}

testAutoembedAnime().catch(console.error);

