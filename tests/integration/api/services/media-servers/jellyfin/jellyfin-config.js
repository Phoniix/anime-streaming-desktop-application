/**
 * Jellyfin Configuration
 * Default configuration for Jellyfin testing
 */

export const JELLYFIN_CONFIG = {
  serviceName: 'Jellyfin',
  baseUrl: process.env.JELLYFIN_URL || 'http://localhost:8096',
  port: 8096,
  defaultTimeout: 15000,
  apiKey: process.env.JELLYFIN_API_KEY || null, // Required for most endpoints
  
  // API structure
  endpoints: {
    root: '/',
    api: '/api',
    items: '/Items',
    search: '/Search',
    streaming: '/Videos',
  },
  
  // Test configuration
  testAnime: {
    title: 'Naruto',
    expectedEpisodes: 220,
  },
};



