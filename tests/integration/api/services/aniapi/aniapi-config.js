/**
 * AniAPI Configuration
 * Default configuration for AniAPI testing
 */

export const ANIAPI_CONFIG = {
  serviceName: 'AniAPI',
  baseUrl: process.env.ANIAPI_URL || 'https://api.aniapi.com',
  port: null, // Public API, no port
  defaultTimeout: 15000,
  apiKey: process.env.ANIAPI_KEY || null, // May require API key
  
  // API structure
  endpoints: {
    root: '/v1',
    search: '/v1/anime',
    info: '/v1/anime',
    episodes: '/v1/episode',
  },
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



