/**
 * Result Aggregator
 * Collects and aggregates results from multiple test runs
 */

import { calculateStats } from './test-helpers.js';

/**
 * Aggregate results from multiple test runs
 * @param {Array<object>} results - Array of test results
 * @returns {object} Aggregated statistics
 */
export function aggregateResults(results) {
  if (!results || results.length === 0) {
    return {
      total: 0,
      successful: 0,
      failed: 0,
      successRate: 0,
      responseTimes: [],
      errors: [],
    };
  }

  const responseTimes = [];
  const errors = [];
  let successful = 0;
  let failed = 0;

  results.forEach(result => {
    if (result.success) {
      successful++;
      if (result.duration !== undefined) {
        responseTimes.push(result.duration);
      }
    } else {
      failed++;
      if (result.error) {
        errors.push(result.error);
      }
    }
  });

  const stats = calculateStats(responseTimes);
  const successRate = results.length > 0 
    ? (successful / results.length) * 100 
    : 0;

  return {
    total: results.length,
    successful,
    failed,
    successRate: Number(successRate.toFixed(2)),
    responseTimeStats: stats,
    errors: errors.slice(0, 10), // Limit to first 10 errors
    errorCount: errors.length,
  };
}

/**
 * Aggregate provider test results
 * @param {Array<object>} providerResults - Array of provider test results
 * @returns {object} Aggregated provider statistics
 */
export function aggregateProviderResults(providerResults) {
  const working = providerResults.filter(r => r.overall?.working);
  const failed = providerResults.filter(r => !r.overall?.working);
  
  const avgScores = providerResults
    .map(r => r.overall?.score || 0)
    .filter(s => s > 0);
  
  const avgScore = avgScores.length > 0
    ? avgScores.reduce((a, b) => a + b, 0) / avgScores.length
    : 0;

  return {
    total: providerResults.length,
    working: working.length,
    failed: failed.length,
    workingRate: providerResults.length > 0
      ? (working.length / providerResults.length) * 100
      : 0,
    averageScore: Number(avgScore.toFixed(2)),
    workingProviders: working.map(r => ({
      id: r.id,
      score: r.overall?.score || 0,
    })),
    failedProviders: failed.map(r => ({
      id: r.id,
      score: r.overall?.score || 0,
      errors: r.errors || [],
    })),
  };
}

/**
 * Generate summary statistics from test results
 * @param {object} testResults - Test results object
 * @returns {object} Summary statistics
 */
export function generateSummary(testResults) {
  const summary = {
    service: testResults.service || 'Unknown',
    timestamp: testResults.timestamp || new Date().toISOString(),
    discovery: null,
    providers: null,
    performance: null,
    overall: {
      status: 'UNKNOWN',
      score: 0,
      recommendation: 'NOT_TESTED',
    },
  };

  // Aggregate discovery results
  if (testResults.discovery) {
    summary.discovery = {
      available: testResults.discovery.available || false,
      endpoints: testResults.discovery.endpoints || [],
      authentication: testResults.discovery.authentication || 'UNKNOWN',
    };
  }

  // Aggregate provider results
  if (testResults.providers) {
    summary.providers = aggregateProviderResults(testResults.providers.results || []);
  }

  // Aggregate performance results
  if (testResults.performance) {
    const perfResults = testResults.performance.results || [];
    summary.performance = aggregateResults(perfResults);
  }

  // Calculate overall score and recommendation
  let score = 0;
  let factors = 0;

  if (summary.discovery?.available) {
    score += 25;
    factors++;
  }

  if (summary.providers?.working > 0) {
    const providerScore = (summary.providers.working / summary.providers.total) * 25;
    score += providerScore;
    factors++;
  }

  if (summary.performance?.successRate > 0) {
    const perfScore = (summary.performance.successRate / 100) * 25;
    score += perfScore;
    factors++;
  }

  // Response time score (lower is better, max 25 points)
  if (summary.performance?.responseTimeStats?.avg) {
    const avgTime = summary.performance.responseTimeStats.avg;
    let timeScore = 25;
    if (avgTime > 5000) timeScore = 10;
    else if (avgTime > 3000) timeScore = 15;
    else if (avgTime > 2000) timeScore = 20;
    score += timeScore;
    factors++;
  }

  summary.overall.score = Math.round(score);
  summary.overall.factors = factors;

  // Determine recommendation
  if (summary.overall.score >= 80) {
    summary.overall.status = 'EXCELLENT';
    summary.overall.recommendation = 'HIGHLY_RECOMMENDED';
  } else if (summary.overall.score >= 60) {
    summary.overall.status = 'GOOD';
    summary.overall.recommendation = 'RECOMMENDED';
  } else if (summary.overall.score >= 40) {
    summary.overall.status = 'FAIR';
    summary.overall.recommendation = 'CONDITIONAL';
  } else {
    summary.overall.status = 'POOR';
    summary.overall.recommendation = 'NOT_RECOMMENDED';
  }

  return summary;
}



