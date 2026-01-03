/**
 * Result Formatter
 * Formats test results for display and comparison
 */

export class ResultFormatter {
  /**
   * Format test results as human-readable text
   * @param {object} results - Test results
   * @returns {string} Formatted text
   */
  static formatText(results) {
    let output = '';
    
    output += '\n';
    output += '╔═══════════════════════════════════════════════════════════╗\n';
    output += `║   Test Results: ${results.service || 'Unknown Service'}\n`;
    output += '╚═══════════════════════════════════════════════════════════╝\n';
    output += `Timestamp: ${results.timestamp || new Date().toISOString()}\n`;
    output += `Base URL: ${results.baseUrl || 'N/A'}\n`;
    output += '\n';

    // Format discovery results
    if (results.suites?.discovery) {
      const discovery = results.suites.discovery;
      output += '📋 Discovery Tests\n';
      output += '───────────────────────────────────────────────────────────\n';
      output += `Service Available: ${discovery.available ? '✅ Yes' : '❌ No'}\n`;
      if (discovery.endpoints?.length > 0) {
        output += `Endpoints Found: ${discovery.endpoints.join(', ')}\n`;
      }
      output += `Authentication: ${discovery.authentication}\n`;
      output += '\n';
    }

    // Format provider results
    if (results.suites?.providers) {
      const providers = results.suites.providers;
      output += '📋 Provider Tests\n';
      output += '───────────────────────────────────────────────────────────\n';
      output += `Total Providers: ${providers.providers || 0}\n`;
      output += `Working: ${providers.working || 0}\n`;
      output += `Failed: ${providers.failed || 0}\n`;
      
      if (providers.results?.length > 0) {
        output += '\nProvider Details:\n';
        providers.results.forEach(provider => {
          const status = provider.overall?.working ? '✅' : '❌';
          output += `  ${status} ${provider.id || provider.name}: Score ${provider.overall?.score || 0}/100\n`;
        });
      }
      output += '\n';
    }

    // Format performance results
    if (results.suites?.performance) {
      const performance = results.suites.performance;
      output += '⏱️  Performance Tests\n';
      output += '───────────────────────────────────────────────────────────\n';
      
      if (performance.results?.length > 0) {
        performance.results.forEach(endpoint => {
          output += `\n${endpoint.endpoint}:\n`;
          const durations = endpoint.results
            .filter(r => r.success && r.duration)
            .map(r => r.duration);
          
          if (durations.length > 0) {
            const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
            const min = Math.min(...durations);
            const max = Math.max(...durations);
            output += `  Average: ${avg.toFixed(2)}ms\n`;
            output += `  Min/Max: ${min.toFixed(2)}ms / ${max.toFixed(2)}ms\n`;
            output += `  Success Rate: ${(durations.length / endpoint.results.length * 100).toFixed(1)}%\n`;
          }
        });
      }
      output += '\n';
    }

    return output;
  }

  /**
   * Format test results as JSON
   * @param {object} results - Test results
   * @returns {string} JSON string
   */
  static formatJSON(results) {
    return JSON.stringify(results, null, 2);
  }

  /**
   * Format test results as Markdown
   * @param {object} results - Test results
   * @returns {string} Markdown string
   */
  static formatMarkdown(results) {
    let md = '';
    
    md += `# Test Results: ${results.service || 'Unknown Service'}\n\n`;
    md += `**Timestamp:** ${results.timestamp || new Date().toISOString()}\n`;
    md += `**Base URL:** ${results.baseUrl || 'N/A'}\n\n`;

    // Discovery results
    if (results.suites?.discovery) {
      const discovery = results.suites.discovery;
      md += `## Discovery Tests\n\n`;
      md += `- **Service Available:** ${discovery.available ? '✅ Yes' : '❌ No'}\n`;
      if (discovery.endpoints?.length > 0) {
        md += `- **Endpoints:** ${discovery.endpoints.join(', ')}\n`;
      }
      md += `- **Authentication:** ${discovery.authentication}\n\n`;
    }

    // Provider results
    if (results.suites?.providers) {
      const providers = results.suites.providers;
      md += `## Provider Tests\n\n`;
      md += `- **Total Providers:** ${providers.providers || 0}\n`;
      md += `- **Working:** ${providers.working || 0}\n`;
      md += `- **Failed:** ${providers.failed || 0}\n\n`;
      
      if (providers.results?.length > 0) {
        md += `### Provider Details\n\n`;
        md += `| Provider | Status | Score |\n`;
        md += `|----------|--------|-------|\n`;
        providers.results.forEach(provider => {
          const status = provider.overall?.working ? '✅ Working' : '❌ Failed';
          md += `| ${provider.id || provider.name} | ${status} | ${provider.overall?.score || 0}/100 |\n`;
        });
        md += '\n';
      }
    }

    // Performance results
    if (results.suites?.performance) {
      const performance = results.suites.performance;
      md += `## Performance Tests\n\n`;
      
      if (performance.results?.length > 0) {
        performance.results.forEach(endpoint => {
          md += `### ${endpoint.endpoint}\n\n`;
          const durations = endpoint.results
            .filter(r => r.success && r.duration)
            .map(r => r.duration);
          
          if (durations.length > 0) {
            const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
            const min = Math.min(...durations);
            const max = Math.max(...durations);
            const successRate = (durations.length / endpoint.results.length * 100).toFixed(1);
            
            md += `- **Average:** ${avg.toFixed(2)}ms\n`;
            md += `- **Min/Max:** ${min.toFixed(2)}ms / ${max.toFixed(2)}ms\n`;
            md += `- **Success Rate:** ${successRate}%\n\n`;
          }
        });
      }
    }

    return md;
  }

  /**
   * Format comparison results
   * @param {Array<object>} serviceResults - Array of service test results
   * @returns {string} Formatted comparison
   */
  static formatComparison(serviceResults) {
    let output = '';
    
    output += '\n';
    output += '╔═══════════════════════════════════════════════════════════╗\n';
    output += '║   Service Comparison Results                              ║\n';
    output += '╚═══════════════════════════════════════════════════════════╝\n';
    output += '\n';

    // Create comparison table
    output += 'Service Comparison:\n';
    output += '───────────────────────────────────────────────────────────\n';
    output += 'Service'.padEnd(20) + 'Available'.padEnd(12) + 'Providers'.padEnd(12) + 'Status\n';
    output += '─'.repeat(60) + '\n';

    serviceResults.forEach(result => {
      const service = (result.service || 'Unknown').padEnd(20);
      const available = (result.suites?.discovery?.available ? '✅ Yes' : '❌ No').padEnd(12);
      const providers = result.suites?.providers 
        ? `${result.suites.providers.working}/${result.suites.providers.providers}`.padEnd(12)
        : 'N/A'.padEnd(12);
      
      let status = '❌ Not Tested';
      if (result.suites?.discovery?.available) {
        if (result.suites?.providers?.working > 0) {
          status = '✅ Working';
        } else {
          status = '⚠️  No Providers';
        }
      }

      output += service + available + providers + status + '\n';
    });

    output += '\n';
    return output;
  }
}



