/**
 * Service Comparison Test
 * Runs all service tests and compares them side-by-side
 */

import { runDiscoveryTests as runKurojiDiscovery } from '../services/kuroji/test-kuroji-discovery.js';
import { runProviderTests as runKurojiProviders } from '../services/kuroji/test-kuroji-providers.js';
import { runDiscoveryTests as runEnimeDiscovery } from '../services/enime/test-enime-discovery.js';
import { runProviderTests as runEnimeProviders } from '../services/enime/test-enime-providers.js';
import { runDiscoveryTests as runAniAPIDiscovery } from '../services/aniapi/test-aniapi-discovery.js';
import { runEndpointTests as runAniAPIEndpoints } from '../services/aniapi/test-aniapi-endpoints.js';
import { runDiscoveryTests as runSeanimeDiscovery } from '../services/media-servers/seanime/test-seanime-discovery.js';
import { runApiTests as runSeanimeAPI } from '../services/media-servers/seanime/test-seanime-api.js';
import { runDiscoveryTests as runAikoDiscovery } from '../services/media-servers/aiko/test-aiko-discovery.js';
import { runApiTests as runAikoAPI } from '../services/media-servers/aiko/test-aiko-api.js';
import { runDiscoveryTests as runJellyfinDiscovery } from '../services/media-servers/jellyfin/test-jellyfin-discovery.js';
import { runApiTests as runJellyfinAPI } from '../services/media-servers/jellyfin/test-jellyfin-api.js';
import { ResultFormatter } from '../services/base/ResultFormatter.js';
import { generateSummary } from '../utils/result-aggregator.js';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../../../../..');
const DOCS_DIR = join(PROJECT_ROOT, 'docs');

const SERVICES = [
  {
    id: 'kuroji',
    name: 'Kuroji API',
    discovery: runKurojiDiscovery,
    providers: runKurojiProviders,
    performance: null, // Can be added later
  },
  {
    id: 'enime',
    name: 'Enime API',
    discovery: runEnimeDiscovery,
    providers: runEnimeProviders,
    performance: null,
  },
  {
    id: 'aniapi',
    name: 'AniAPI',
    discovery: runAniAPIDiscovery,
    endpoints: runAniAPIEndpoints,
    performance: null,
  },
  {
    id: 'seanime',
    name: 'Seanime',
    discovery: runSeanimeDiscovery,
    api: runSeanimeAPI,
  },
  {
    id: 'aiko',
    name: 'Aiko',
    discovery: runAikoDiscovery,
    api: runAikoAPI,
  },
  {
    id: 'jellyfin',
    name: 'Jellyfin',
    discovery: runJellyfinDiscovery,
    api: runJellyfinAPI,
  },
];

async function runServiceComparison() {
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Service Comparison Test Suite                           ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log(`Testing ${SERVICES.length} services`);
  console.log(`Test Anime: Naruto`);
  console.log('');

  const allResults = [];
  const comparisonResults = {
    timestamp: new Date().toISOString(),
    services: [],
    summary: {},
  };

  // Run tests for each service
  for (const service of SERVICES) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${service.name}`);
    console.log('='.repeat(60));

    const serviceResult = {
      id: service.id,
      name: service.name,
      available: false,
      discovery: null,
      providers: null,
      endpoints: null,
      api: null,
      performance: null,
      errors: [],
    };

    try {
      // Run discovery tests
      if (service.discovery) {
        try {
          const discoveryResult = await service.discovery();
          serviceResult.discovery = discoveryResult;
          serviceResult.available = discoveryResult.suites?.discovery?.available || false;
        } catch (error) {
          serviceResult.errors.push(`Discovery failed: ${error.message}`);
          console.error(`❌ Discovery test failed for ${service.name}:`, error.message);
        }
      }

      // Only run other tests if service is available
      if (serviceResult.available) {
        // Run provider/endpoint tests
        if (service.providers) {
          try {
            const providerResult = await service.providers();
            serviceResult.providers = providerResult;
          } catch (error) {
            serviceResult.errors.push(`Providers failed: ${error.message}`);
            console.error(`❌ Provider test failed for ${service.name}:`, error.message);
          }
        }

        if (service.endpoints) {
          try {
            const endpointResult = await service.endpoints();
            serviceResult.endpoints = endpointResult;
          } catch (error) {
            serviceResult.errors.push(`Endpoints failed: ${error.message}`);
            console.error(`❌ Endpoint test failed for ${service.name}:`, error.message);
          }
        }

        if (service.api) {
          try {
            const apiResult = await service.api();
            serviceResult.api = apiResult;
          } catch (error) {
            serviceResult.errors.push(`API failed: ${error.message}`);
            console.error(`❌ API test failed for ${service.name}:`, error.message);
          }
        }
      } else {
        console.log(`⚠️  ${service.name} is not available, skipping further tests`);
      }

      // Generate summary for this service
      serviceResult.summary = generateSummary({
        service: service.name,
        timestamp: new Date().toISOString(),
        suites: {
          discovery: serviceResult.discovery?.suites?.discovery,
          providers: serviceResult.providers?.suites?.providers,
          endpoints: serviceResult.endpoints?.suites,
          api: serviceResult.api?.suites,
        },
      });

      allResults.push(serviceResult);
      comparisonResults.services.push(serviceResult);

      // Small delay between services
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`❌ Fatal error testing ${service.name}:`, error);
      serviceResult.errors.push(`Fatal error: ${error.message}`);
      allResults.push(serviceResult);
      comparisonResults.services.push(serviceResult);
    }
  }

  // Generate comparison summary
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║   Comparison Summary                                      ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');

  const availableServices = allResults.filter(r => r.available);
  const workingServices = allResults.filter(r => 
    r.available && (
      (r.providers?.suites?.providers?.working > 0) ||
      (r.endpoints?.suites) ||
      (r.api?.suites)
    )
  );

  console.log(`\nTotal Services Tested: ${allResults.length}`);
  console.log(`Available Services: ${availableServices.length}`);
  console.log(`Working Services: ${workingServices.length}`);
  console.log('');

  // Display comparison table
  console.log('Service Comparison:');
  console.log('─'.repeat(60));
  console.log('Service'.padEnd(20) + 'Available'.padEnd(12) + 'Status'.padEnd(15) + 'Score');
  console.log('─'.repeat(60));

  allResults.forEach(result => {
    const service = result.name.padEnd(20);
    const available = (result.available ? '✅ Yes' : '❌ No').padEnd(12);
    let status = '❌ Not Available';
    if (result.available) {
      if (result.providers?.suites?.providers?.working > 0 || result.endpoints || result.api) {
        status = '✅ Working';
      } else {
        status = '⚠️  No Providers';
      }
    }
    status = status.padEnd(15);
    const score = result.summary?.overall?.score || 0;
    console.log(service + available + status + score + '/100');
  });

  console.log('');

  // Generate recommendations
  const recommendations = generateRecommendations(allResults);
  console.log('Recommendations:');
  recommendations.forEach((rec, index) => {
    console.log(`  ${index + 1}. ${rec.service}: ${rec.recommendation} (${rec.reason})`);
  });

  // Save results
  comparisonResults.summary = {
    total: allResults.length,
    available: availableServices.length,
    working: workingServices.length,
    recommendations,
  };

  // Save to file
  try {
    const jsonOutput = JSON.stringify(comparisonResults, null, 2);
    const markdownOutput = generateComparisonReport(comparisonResults);
    
    writeFileSync(
      join(DOCS_DIR, 'SERVICE_COMPARISON_RESULTS.json'),
      jsonOutput
    );
    writeFileSync(
      join(DOCS_DIR, 'SERVICE_COMPARISON_RESULTS.md'),
      markdownOutput
    );
    
    console.log('\n✅ Results saved to:');
    console.log(`   - docs/SERVICE_COMPARISON_RESULTS.json`);
    console.log(`   - docs/SERVICE_COMPARISON_RESULTS.md`);
  } catch (error) {
    console.error('⚠️  Failed to save results:', error.message);
  }

  return comparisonResults;
}

function generateRecommendations(results) {
  const recommendations = [];

  results.forEach(result => {
    if (!result.available) {
      recommendations.push({
        service: result.name,
        recommendation: 'NOT_AVAILABLE',
        reason: 'Service is not running or not accessible',
      });
      return;
    }

    const score = result.summary?.overall?.score || 0;
    const workingProviders = result.providers?.suites?.providers?.working || 0;

    if (score >= 80) {
      recommendations.push({
        service: result.name,
        recommendation: 'HIGHLY_RECOMMENDED',
        reason: `High score (${score}/100), ${workingProviders} working providers`,
      });
    } else if (score >= 60) {
      recommendations.push({
        service: result.name,
        recommendation: 'RECOMMENDED',
        reason: `Good score (${score}/100), ${workingProviders} working providers`,
      });
    } else if (score >= 40) {
      recommendations.push({
        service: result.name,
        recommendation: 'CONDITIONAL',
        reason: `Moderate score (${score}/100), may work for specific use cases`,
      });
    } else {
      recommendations.push({
        service: result.name,
        recommendation: 'NOT_RECOMMENDED',
        reason: `Low score (${score}/100), limited functionality`,
      });
    }
  });

  return recommendations.sort((a, b) => {
    const order = { HIGHLY_RECOMMENDED: 0, RECOMMENDED: 1, CONDITIONAL: 2, NOT_RECOMMENDED: 3, NOT_AVAILABLE: 4 };
    return (order[a.recommendation] || 99) - (order[b.recommendation] || 99);
  });
}

function generateComparisonReport(results) {
  let md = '# Service Comparison Results\n\n';
  md += `**Generated:** ${results.timestamp}\n\n`;
  md += `## Summary\n\n`;
  md += `- **Total Services Tested:** ${results.summary.total}\n`;
  md += `- **Available Services:** ${results.summary.available}\n`;
  md += `- **Working Services:** ${results.summary.working}\n\n`;

  md += `## Service Details\n\n`;
  
  results.services.forEach(service => {
    md += `### ${service.name}\n\n`;
    md += `- **Available:** ${service.available ? '✅ Yes' : '❌ No'}\n`;
    md += `- **Overall Score:** ${service.summary?.overall?.score || 0}/100\n`;
    md += `- **Recommendation:** ${service.summary?.overall?.recommendation || 'NOT_TESTED'}\n\n`;

    if (service.providers) {
      const providers = service.providers.suites?.providers;
      if (providers) {
        md += `**Providers:** ${providers.working || 0}/${providers.providers || 0} working\n\n`;
      }
    }

    if (service.errors?.length > 0) {
      md += `**Errors:**\n`;
      service.errors.forEach(error => {
        md += `- ${error}\n`;
      });
      md += '\n';
    }
  });

  md += `## Recommendations\n\n`;
  results.summary.recommendations?.forEach((rec, index) => {
    md += `${index + 1}. **${rec.service}**: ${rec.recommendation} - ${rec.reason}\n`;
  });

  return md;
}

// Run comparison if executed directly
runServiceComparison().catch(console.error);

export { runServiceComparison, generateComparisonReport };

