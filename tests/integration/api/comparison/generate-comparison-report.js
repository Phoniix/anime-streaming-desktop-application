/**
 * Comparison Report Generator
 * Generates markdown reports from comparison test results
 */

import { writeFileSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '../../../../..');
const DOCS_DIR = join(PROJECT_ROOT, 'docs');

/**
 * Generate comparison report from results
 * @param {object} results - Comparison test results
 * @returns {string} Markdown report
 */
export function generateComparisonReport(results) {
  let md = '# Service Comparison Results\n\n';
  md += `**Generated:** ${results.timestamp || new Date().toISOString()}\n\n`;

  // Summary section
  md += `## Summary\n\n`;
  md += `- **Total Services Tested:** ${results.summary?.total || 0}\n`;
  md += `- **Available Services:** ${results.summary?.available || 0}\n`;
  md += `- **Working Services:** ${results.summary?.working || 0}\n\n`;

  // Feature comparison matrix
  md += `## Feature Comparison Matrix\n\n`;
  md += `| Service | Available | Providers | Search | Info | Streaming | Score |\n`;
  md += `|---------|-----------|-----------|--------|------|----------|-------|\n`;

  results.services?.forEach(service => {
    const available = service.available ? '✅' : '❌';
    const providers = service.providers?.suites?.providers 
      ? `${service.providers.suites.providers.working}/${service.providers.suites.providers.providers}`
      : 'N/A';
    const search = service.discovery?.suites?.discovery?.available ? '✅' : '❌';
    const info = service.providers?.suites?.providers?.results?.some(r => r.info?.success) ? '✅' : '❌';
    const streaming = service.providers?.suites?.providers?.results?.some(r => r.streaming?.success) ? '✅' : '❌';
    const score = service.summary?.overall?.score || 0;

    md += `| ${service.name} | ${available} | ${providers} | ${search} | ${info} | ${streaming} | ${score}/100 |\n`;
  });

  md += '\n';

  // Detailed service information
  md += `## Service Details\n\n`;

  results.services?.forEach(service => {
    md += `### ${service.name}\n\n`;
    md += `- **Status:** ${service.available ? '✅ Available' : '❌ Not Available'}\n`;
    md += `- **Overall Score:** ${service.summary?.overall?.score || 0}/100\n`;
    md += `- **Recommendation:** ${service.summary?.overall?.recommendation || 'NOT_TESTED'}\n\n`;

    // Discovery results
    if (service.discovery) {
      const discovery = service.discovery.suites?.discovery;
      if (discovery) {
        md += `#### Discovery\n\n`;
        md += `- **Available:** ${discovery.available ? 'Yes' : 'No'}\n`;
        if (discovery.endpoints?.length > 0) {
          md += `- **Endpoints:** ${discovery.endpoints.join(', ')}\n`;
        }
        md += `- **Authentication:** ${discovery.authentication}\n\n`;
      }
    }

    // Provider results
    if (service.providers) {
      const providers = service.providers.suites?.providers;
      if (providers) {
        md += `#### Providers\n\n`;
        md += `- **Total:** ${providers.providers || 0}\n`;
        md += `- **Working:** ${providers.working || 0}\n`;
        md += `- **Failed:** ${providers.failed || 0}\n\n`;

        if (providers.results?.length > 0) {
          md += `| Provider | Status | Score |\n`;
          md += `|----------|--------|-------|\n`;
          providers.results.forEach(provider => {
            const status = provider.overall?.working ? '✅ Working' : '❌ Failed';
            md += `| ${provider.id || provider.name} | ${status} | ${provider.overall?.score || 0}/100 |\n`;
          });
          md += '\n';
        }
      }
    }

    // Errors
    if (service.errors?.length > 0) {
      md += `#### Errors\n\n`;
      service.errors.forEach(error => {
        md += `- ${error}\n`;
      });
      md += '\n';
    }
  });

  // Recommendations
  md += `## Recommendations\n\n`;
  results.summary?.recommendations?.forEach((rec, index) => {
    const emoji = rec.recommendation === 'HIGHLY_RECOMMENDED' ? '⭐' :
                  rec.recommendation === 'RECOMMENDED' ? '✅' :
                  rec.recommendation === 'CONDITIONAL' ? '⚠️' : '❌';
    md += `${index + 1}. ${emoji} **${rec.service}**: ${rec.recommendation}\n`;
    md += `   - ${rec.reason}\n\n`;
  });

  return md;
}

/**
 * Save comparison report to file
 * @param {object} results - Comparison test results
 * @param {string} format - Output format ('markdown' or 'json')
 */
export function saveComparisonReport(results, format = 'markdown') {
  try {
    if (format === 'markdown') {
      const markdown = generateComparisonReport(results);
      writeFileSync(
        join(DOCS_DIR, 'SERVICE_COMPARISON_RESULTS.md'),
        markdown
      );
      console.log('✅ Markdown report saved to docs/SERVICE_COMPARISON_RESULTS.md');
    } else if (format === 'json') {
      const json = JSON.stringify(results, null, 2);
      writeFileSync(
        join(DOCS_DIR, 'SERVICE_COMPARISON_RESULTS.json'),
        json
      );
      console.log('✅ JSON report saved to docs/SERVICE_COMPARISON_RESULTS.json');
    }
  } catch (error) {
    console.error('❌ Failed to save report:', error);
    throw error;
  }
}

// If executed directly, read results and generate report
try {
  const resultsPath = join(DOCS_DIR, 'SERVICE_COMPARISON_RESULTS.json');
  const results = JSON.parse(readFileSync(resultsPath, 'utf-8'));
  const report = generateComparisonReport(results);
  saveComparisonReport(results, 'markdown');
  console.log('\n' + report);
} catch (error) {
  console.error('❌ Error generating report:', error.message);
  console.log('💡 Run test-service-comparison.js first to generate results');
  process.exit(1);
}

