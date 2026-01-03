/**
 * Seanime Configuration
 * Default configuration for Seanime testing
 */

export const SEANIME_CONFIG = {
  serviceName: 'Seanime',
  baseUrl: process.env.SEANIME_URL || 'http://localhost:43211',
  port: 43211,
  defaultTimeout: 15000,
  
  // API structure (to be discovered)
  endpoints: {
    root: '/',
    api: '/api',
    library: '/api/library',
    streaming: '/api/stream',
  },
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



