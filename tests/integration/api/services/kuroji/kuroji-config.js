/**
 * Kuroji API Configuration
 * Default configuration for Kuroji API testing
 */

export const KUROJI_CONFIG = {
  serviceName: 'Kuroji API',
  baseUrl: process.env.KUROJI_URL || 'http://localhost:3002',
  port: 3002,
  defaultTimeout: 15000,
  
  // API structure (to be discovered)
  endpoints: {
    root: '/',
    search: '/api/anime/search', // Example - needs verification
    info: '/api/anime/info',     // Example - needs verification
    watch: '/api/anime/watch',   // Example - needs verification
  },
  
  // Provider list (to be discovered)
  providers: [
    // Will be populated during discovery
  ],
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



