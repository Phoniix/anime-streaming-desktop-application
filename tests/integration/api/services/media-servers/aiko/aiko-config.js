/**
 * Aiko Configuration
 * Default configuration for Aiko testing
 */

export const AIKO_CONFIG = {
  serviceName: 'Aiko',
  baseUrl: process.env.AIKO_URL || 'http://localhost:3004',
  port: 3004,
  defaultTimeout: 15000,
  
  // API structure (to be discovered)
  endpoints: {
    root: '/',
    api: '/api',
    watchlist: '/api/watchlist',
    streaming: '/api/stream',
  },
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



