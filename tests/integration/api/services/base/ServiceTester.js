/**
 * Base Service Tester
 * Abstract base class for all service tests
 * Provides common functionality for testing anime streaming services
 */

import { makeRequest, checkServiceHealth } from '../../utils/http-client.js';
import { 
  sleep, 
  extractAnimeId, 
  extractEpisodeId,
  validateAnimeData,
  validateStreamingSource,
  TEST_ANIME 
} from '../../utils/test-helpers.js';

export class ServiceTester {
  constructor(config) {
    this.config = config;
    this.baseUrl = config.baseUrl || `http://localhost:${config.port || 3001}`;
    this.serviceName = config.serviceName || 'Unknown Service';
    this.testAnime = config.testAnime || TEST_ANIME.naruto;
    this.results = {
      service: this.serviceName,
      timestamp: new Date().toISOString(),
      baseUrl: this.baseUrl,
      tests: {},
    };
  }

  /**
   * Make HTTP request (wrapper around http-client)
   * @param {string} endpoint - Endpoint path
   * @param {object} options - Request options
   * @returns {Promise<object>} Response
   */
  async makeRequest(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    return makeRequest(url, options);
  }

  /**
   * Test health check / root endpoint
   * @returns {Promise<object>} Test result
   */
  async testHealthCheck() {
    const result = {
      name: 'Health Check',
      success: false,
      duration: 0,
      error: null,
      data: null,
    };

    try {
      const start = Date.now();
      const response = await this.makeRequest('/');
      result.duration = Date.now() - start;
      result.success = response.success;
      result.data = response.data;
      result.statusCode = response.statusCode;

      if (!result.success) {
        result.error = `HTTP ${response.statusCode}`;
      }
    } catch (error) {
      result.error = error.message || error.error || 'Unknown error';
    }

    this.results.tests.healthCheck = result;
    return result;
  }

  /**
   * Test search functionality
   * @param {string} query - Search query (default: test anime title)
   * @returns {Promise<object>} Test result with search results
   */
  async testSearch(query = null) {
    const searchQuery = query || this.testAnime.title;
    const result = {
      name: 'Search',
      success: false,
      duration: 0,
      error: null,
      results: [],
      animeId: null,
    };

    try {
      const searchUrl = this.getSearchUrl(searchQuery);
      const start = Date.now();
      const response = await this.makeRequest(searchUrl);
      result.duration = Date.now() - start;
      result.success = response.success;
      result.statusCode = response.statusCode;

      if (result.success && response.data) {
        result.results = this.parseSearchResults(response.data);
        result.animeId = extractAnimeId({ data: response.data });
      } else {
        result.error = `HTTP ${response.statusCode}`;
      }
    } catch (error) {
      result.error = error.message || error.error || 'Unknown error';
    }

    this.results.tests.search = result;
    return result;
  }

  /**
   * Test anime info retrieval
   * @param {string} animeId - Anime ID (from search if not provided)
   * @returns {Promise<object>} Test result with anime info
   */
  async testInfo(animeId = null) {
    const result = {
      name: 'Get Anime Info',
      success: false,
      duration: 0,
      error: null,
      animeInfo: null,
      episodes: [],
      episodeCount: 0,
    };

    try {
      // Get anime ID from search if not provided
      if (!animeId) {
        const searchResult = this.results.tests.search;
        if (!searchResult || !searchResult.animeId) {
          result.error = 'No anime ID available (search must be run first)';
          this.results.tests.info = result;
          return result;
        }
        animeId = searchResult.animeId;
      }

      const infoUrl = this.getInfoUrl(animeId);
      const start = Date.now();
      const response = await this.makeRequest(infoUrl);
      result.duration = Date.now() - start;
      result.success = response.success;
      result.statusCode = response.statusCode;

      if (result.success && response.data) {
        result.animeInfo = response.data;
        result.episodes = this.parseEpisodes(response.data);
        result.episodeCount = result.episodes.length;
        
        // Validate anime data
        const validation = validateAnimeData(response.data);
        result.validation = validation;
      } else {
        result.error = `HTTP ${response.statusCode}`;
      }
    } catch (error) {
      result.error = error.message || error.error || 'Unknown error';
    }

    this.results.tests.info = result;
    return result;
  }

  /**
   * Test streaming URL retrieval
   * @param {string} episodeId - Episode ID (from info if not provided)
   * @param {number} episodeNumber - Episode number (1-based)
   * @returns {Promise<object>} Test result with streaming sources
   */
  async testStreaming(episodeId = null, episodeNumber = 1) {
    const result = {
      name: 'Get Streaming Sources',
      success: false,
      duration: 0,
      error: null,
      sources: [],
      sourceCount: 0,
    };

    try {
      // Get episode ID from info if not provided
      if (!episodeId) {
        const infoResult = this.results.tests.info;
        if (!infoResult || !infoResult.animeInfo) {
          result.error = 'No anime info available (info test must be run first)';
          this.results.tests.streaming = result;
          return result;
        }
        episodeId = extractEpisodeId(infoResult.animeInfo, episodeNumber);
        if (!episodeId) {
          result.error = `Episode ${episodeNumber} not found in anime info`;
          this.results.tests.streaming = result;
          return result;
        }
      }

      const watchUrl = this.getWatchUrl(episodeId);
      const start = Date.now();
      const response = await this.makeRequest(watchUrl);
      result.duration = Date.now() - start;
      result.success = response.success;
      result.statusCode = response.statusCode;

      if (result.success && response.data) {
        result.sources = this.parseStreamingSources(response.data);
        result.sourceCount = result.sources.length;
        
        // Validate sources
        result.validSources = result.sources.filter(s => {
          const validation = validateStreamingSource(s);
          return validation.valid;
        }).length;
      } else {
        result.error = `HTTP ${response.statusCode}`;
      }
    } catch (error) {
      result.error = error.message || error.error || 'Unknown error';
    }

    this.results.tests.streaming = result;
    return result;
  }

  /**
   * Get search URL (to be overridden by subclasses)
   * @param {string} query - Search query
   * @returns {string} Search URL
   */
  getSearchUrl(query) {
    throw new Error('getSearchUrl() must be implemented by subclass');
  }

  /**
   * Get info URL (to be overridden by subclasses)
   * @param {string} animeId - Anime ID
   * @returns {string} Info URL
   */
  getInfoUrl(animeId) {
    throw new Error('getInfoUrl() must be implemented by subclass');
  }

  /**
   * Get watch/streaming URL (to be overridden by subclasses)
   * @param {string} episodeId - Episode ID
   * @returns {string} Watch URL
   */
  getWatchUrl(episodeId) {
    throw new Error('getWatchUrl() must be implemented by subclass');
  }

  /**
   * Parse search results (to be overridden by subclasses)
   * @param {object} data - Response data
   * @returns {Array} Array of search results
   */
  parseSearchResults(data) {
    // Default implementation - can be overridden
    if (data.results && Array.isArray(data.results)) {
      return data.results;
    }
    if (Array.isArray(data)) {
      return data;
    }
    if (data.id) {
      return [data];
    }
    return [];
  }

  /**
   * Parse episodes from anime info (to be overridden by subclasses)
   * @param {object} data - Anime info data
   * @returns {Array} Array of episodes
   */
  parseEpisodes(data) {
    // Default implementation - can be overridden
    if (data.episodes && Array.isArray(data.episodes)) {
      return data.episodes;
    }
    return [];
  }

  /**
   * Parse streaming sources (to be overridden by subclasses)
   * @param {object} data - Watch response data
   * @returns {Array} Array of streaming sources
   */
  parseStreamingSources(data) {
    // Default implementation - can be overridden
    if (data.sources && Array.isArray(data.sources)) {
      return data.sources;
    }
    return [];
  }

  /**
   * Check if service is available
   * @returns {Promise<boolean>} True if service is running
   */
  async isAvailable() {
    return checkServiceHealth(this.baseUrl);
  }

  /**
   * Get test results
   * @returns {object} Test results
   */
  getResults() {
    return this.results;
  }

  /**
   * Reset test results
   */
  resetResults() {
    this.results = {
      service: this.serviceName,
      timestamp: new Date().toISOString(),
      baseUrl: this.baseUrl,
      tests: {},
    };
  }
}



