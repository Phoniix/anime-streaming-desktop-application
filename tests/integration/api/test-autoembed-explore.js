// Explore Autoembed to find correct URL format
import https from 'https';

async function fetchAndAnalyze(url, description) {
  return new Promise((resolve) => {
    console.log(`\n🔍 Exploring: ${description}`);
    console.log(`   URL: ${url}`);
    
    const req = https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log(`   Status: ${res.statusCode}`);
        
        if (res.statusCode === 200) {
          // Look for patterns in HTML that might indicate URL structure
          const html = data.toString();
          
          // Check for common patterns
          if (html.includes('anime')) {
            console.log(`   ✅ HTML contains "anime" keyword`);
            // Try to extract example URLs
            const urlMatches = html.match(/https?:\/\/[^\s"']+anime[^\s"']*/gi);
            if (urlMatches && urlMatches.length > 0) {
              console.log(`   📋 Found potential anime URLs in HTML:`);
              urlMatches.slice(0, 5).forEach((match, i) => {
                console.log(`      ${i + 1}. ${match.substring(0, 80)}...`);
              });
            }
          }
          
          // Check for API documentation
          if (html.includes('api') || html.includes('API') || html.includes('documentation')) {
            console.log(`   📚 HTML mentions API/documentation`);
          }
          
          // Check for embed examples
          if (html.includes('embed') || html.includes('iframe')) {
            console.log(`   🎬 HTML contains embed/iframe references`);
          }
          
          // Show first 500 chars for manual inspection
          console.log(`   📄 First 500 chars of response:`);
          console.log(`   ${html.substring(0, 500).replace(/\n/g, ' ')}...`);
        } else {
          console.log(`   ❌ Status ${res.statusCode}`);
        }
        
        resolve({ statusCode: res.statusCode, hasAnime: data.toString().includes('anime') });
      });
    });

    req.on('error', (error) => {
      console.log(`   ❌ Error: ${error.message}`);
      resolve({ error: error.message, hasAnime: false });
    });

    req.setTimeout(10000, () => {
      req.destroy();
      console.log(`   ❌ Timeout`);
      resolve({ error: 'Timeout' });
    });
  });
}

async function exploreAutoembed() {
  console.log('🚀 Autoembed URL Format Exploration');
  console.log('============================================================');
  console.log('Trying to discover correct URL format by analyzing the website...\n');

  const urls = [
    { url: 'https://autoembed.cc/', desc: 'Root domain' },
    { url: 'https://autoembed.cc/anime/', desc: 'Anime directory' },
    { url: 'https://autoembed.cc/docs', desc: 'Documentation' },
    { url: 'https://autoembed.cc/api', desc: 'API endpoint' },
  ];

  for (const { url, desc } of urls) {
    await fetchAndAnalyze(url, desc);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n============================================================');
  console.log('💡 NEXT STEPS:');
  console.log('============================================================');
  console.log('1. If URLs found in HTML, test those formats');
  console.log('2. If documentation found, check for API examples');
  console.log('3. Manual inspection: Visit https://autoembed.cc in browser');
  console.log('   and check for anime examples or documentation');
  console.log('============================================================');
}

exploreAutoembed().catch(console.error);

