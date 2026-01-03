/**
 * Common Test Utilities
 * Shared helper functions for all service tests
 */

/**
 * Sleep/delay function
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} initialDelay - Initial delay in ms
 * @returns {Promise<any>} Result of the function
 */
export async function retry(fn, maxRetries = 3, initialDelay = 1000) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
  }
  
  throw lastError;
}

/**
 * Calculate statistics from response times
 * @param {number[]} responseTimes - Array of response times in ms
 * @returns {object} Statistics object
 */
export function calculateStats(responseTimes) {
  if (responseTimes.length === 0) {
    return null;
  }

  const sorted = [...responseTimes].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const avg = sum / sorted.length;
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];

  const p50 = sorted[Math.floor(sorted.length * 0.5)];
  const p90 = sorted[Math.floor(sorted.length * 0.9)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const p99 = sorted[Math.floor(sorted.length * 0.99)];

  return {
    count: sorted.length,
    avg: Number(avg.toFixed(2)),
    median: Number(median.toFixed(2)),
    min: sorted[0],
    max: sorted[sorted.length - 1],
    p50: Number(p50.toFixed(2)),
    p90: Number(p90.toFixed(2)),
    p95: Number(p95.toFixed(2)),
    p99: Number(p99.toFixed(2)),
  };
}

/**
 * Format duration in human-readable format
 * @param {number} ms - Milliseconds
 * @returns {string} Formatted duration
 */
export function formatDuration(ms) {
  if (ms < 1000) return `${ms.toFixed(0)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60000).toFixed(2)}m`;
}

/**
 * Test data - known anime titles for consistent testing
 */
export const TEST_ANIME = {
  naruto: {
    title: 'Naruto',
    anilistId: 20,
    expectedEpisodes: 220,
    expectedGenres: ['Action', 'Comedy', 'Super Power'],
    expectedYear: 2002,
  },
  onePiece: {
    title: 'One Piece',
    anilistId: 21,
    expectedEpisodes: 1000,
    expectedGenres: ['Action', 'Adventure', 'Comedy'],
    expectedYear: 1999,
  },
  attackOnTitan: {
    title: 'Attack on Titan',
    anilistId: 16498,
    expectedEpisodes: 75,
    expectedGenres: ['Action', 'Drama', 'Fantasy'],
    expectedYear: 2013,
  },
};

/**
 * Validate anime data structure
 * @param {object} animeData - Anime data to validate
 * @returns {object} Validation result
 */
export function validateAnimeData(animeData) {
  const errors = [];
  const warnings = [];

  if (!animeData) {
    return { valid: false, errors: ['Anime data is null or undefined'], warnings: [] };
  }

  if (!animeData.id) errors.push('Missing id field');
  if (!animeData.title) errors.push('Missing title field');

  if (!animeData.description) warnings.push('Missing description');
  if (!animeData.episodes || !Array.isArray(animeData.episodes)) {
    warnings.push('Missing or invalid episodes array');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate streaming source structure
 * @param {object} source - Streaming source to validate
 * @returns {object} Validation result
 */
export function validateStreamingSource(source) {
  const errors = [];
  const warnings = [];

  if (!source) {
    return { valid: false, errors: ['Source is null or undefined'], warnings: [] };
  }

  if (!source.url) errors.push('Missing url field');
  if (!source.quality) warnings.push('Missing quality field');

  // Check if URL is accessible format
  if (source.url && !source.url.startsWith('http')) {
    errors.push('URL must start with http:// or https://');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Extract anime ID from search results
 * @param {object} searchResult - Search result data
 * @returns {string|null} Anime ID or null
 */
export function extractAnimeId(searchResult) {
  if (!searchResult || !searchResult.data) return null;

  // Handle different response structures
  if (searchResult.data.results && Array.isArray(searchResult.data.results) && searchResult.data.results.length > 0) {
    return searchResult.data.results[0].id;
  }
  
  if (searchResult.data.id) {
    return searchResult.data.id;
  }
  
  if (Array.isArray(searchResult.data) && searchResult.data.length > 0) {
    return searchResult.data[0].id;
  }

  return null;
}

/**
 * Extract episode ID from anime info
 * @param {object} animeInfo - Anime info data
 * @param {number} episodeNumber - Episode number (1-based)
 * @returns {string|null} Episode ID or null
 */
export function extractEpisodeId(animeInfo, episodeNumber) {
  if (!animeInfo || !animeInfo.episodes || !Array.isArray(animeInfo.episodes)) {
    return null;
  }

  // Try to find by episode number
  const episode = animeInfo.episodes.find(ep => ep.number === episodeNumber);
  if (episode && episode.id) {
    return episode.id;
  }

  // Fallback: try by index
  if (animeInfo.episodes[episodeNumber - 1]?.id) {
    return animeInfo.episodes[episodeNumber - 1].id;
  }

  return null;
}



