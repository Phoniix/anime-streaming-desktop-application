/**
 * Enime API Configuration
 * Default configuration for Enime API testing
 */

export const ENIME_CONFIG = {
  serviceName: 'Enime API',
  baseUrl: process.env.ENIME_URL || 'http://localhost:3003',
  port: 3003,
  defaultTimeout: 15000,
  
  // API structure (to be discovered)
  endpoints: {
    root: '/',
    search: '/api/search',      // Example - needs verification
    info: '/api/anime',         // Example - needs verification
    watch: '/api/watch',        // Example - needs verification
  },
  
  // Provider list (to be discovered)
  providers: [],
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



