/**
 * Consumet API Provider Configuration
 * 
 * Defines available anime streaming providers from Consumet API
 * Each provider has different route structures and capabilities
 */

export interface ConsumetProvider {
  id: string;
  name: string;
  route: string;
  infoFormat: 'path' | 'query'; // How the info endpoint works
  priority: number; // Lower = higher priority (tried first)
  enabled: boolean;
  description?: string;
}

export const CONSUMET_PROVIDERS: ConsumetProvider[] = [
  // Currently Working Providers
  {
    id: 'hianime',
    name: 'HiAnime',
    route: 'hianime',
    infoFormat: 'query',
    priority: 1,
    enabled: true,
    description: 'HiAnime.to - Popular anime streaming site (Fastest)',
  },
  {
    id: 'animeunity',
    name: 'AnimeUnity',
    route: 'animeunity',
    infoFormat: 'query',
    priority: 2,
    enabled: true,
    description: 'AnimeUnity - Multi-language anime platform (Most Reliable)',
  },
  
  // Partially Working / To Test
  {
    id: 'animepahe',
    name: 'AnimePahe',
    route: 'animepahe',
    infoFormat: 'path',
    priority: 3,
    enabled: false,
    description: 'AnimePahe - Search/info works, watch endpoint may fail',
  },
  {
    id: 'animekai',
    name: 'AnimeKai',
    route: 'animekai',
    infoFormat: 'path',
    priority: 4,
    enabled: false,
    description: 'AnimeKai - Info endpoint returns 404 (needs testing)',
  },
  {
    id: 'animesaturn',
    name: 'AnimeSaturn',
    route: 'animesaturn',
    infoFormat: 'path',
    priority: 5,
    enabled: false,
    description: 'AnimeSaturn - Info endpoint returns 404 (needs testing)',
  },
  {
    id: 'kickassanime',
    name: 'KickAssAnime',
    route: 'kickassanime',
    infoFormat: 'path',
    priority: 6,
    enabled: false,
    description: 'KickAssAnime - Info endpoint returns 404 (needs testing)',
  },
  
  // Additional Consumet Providers (To Test)
  {
    id: 'gogoanime',
    name: 'GogoAnime',
    route: 'gogoanime',
    infoFormat: 'path',
    priority: 7,
    enabled: false,
    description: 'GogoAnime - Very popular anime streaming site (needs testing)',
  },
  {
    id: 'zoro9',
    name: 'Zoro9',
    route: 'zoro9',
    infoFormat: 'path',
    priority: 8,
    enabled: false,
    description: 'Zoro9 - Alternative anime streaming platform (needs testing)',
  },
  {
    id: 'aniwatch',
    name: 'AniWatch',
    route: 'aniwatch',
    infoFormat: 'path',
    priority: 9,
    enabled: false,
    description: 'AniWatch - Modern anime streaming site (needs testing)',
  },
  {
    id: 'marin',
    name: 'Marin',
    route: 'marin',
    infoFormat: 'path',
    priority: 10,
    enabled: false,
    description: 'Marin - Anime streaming provider (needs testing)',
  },
  {
    id: '9anime',
    name: '9Anime',
    route: '9anime',
    infoFormat: 'path',
    priority: 11,
    enabled: false,
    description: '9Anime - Popular free anime streaming (needs testing)',
  },
  {
    id: 'animefox',
    name: 'AnimeFox',
    route: 'animefox',
    infoFormat: 'path',
    priority: 12,
    enabled: false,
    description: 'AnimeFox - Anime streaming site (needs testing)',
  },
  {
    id: 'animeindo',
    name: 'AnimeIndo',
    route: 'animeindo',
    infoFormat: 'path',
    priority: 13,
    enabled: false,
    description: 'AnimeIndo - Indonesian anime streaming (needs testing)',
  },
  {
    id: 'animeonsen',
    name: 'AnimeOnsen',
    route: 'animeonsen',
    infoFormat: 'path',
    priority: 14,
    enabled: false,
    description: 'AnimeOnsen - Anime streaming platform (needs testing)',
  },
  {
    id: 'animesuge',
    name: 'AnimeSuge',
    route: 'animesuge',
    infoFormat: 'path',
    priority: 15,
    enabled: false,
    description: 'AnimeSuge - Free anime streaming (needs testing)',
  },
  {
    id: 'animexin',
    name: 'AnimeXin',
    route: 'animexin',
    infoFormat: 'path',
    priority: 16,
    enabled: false,
    description: 'AnimeXin - Anime streaming provider (needs testing)',
  },
  {
    id: 'animedao',
    name: 'AnimeDao',
    route: 'animedao',
    infoFormat: 'path',
    priority: 17,
    enabled: false,
    description: 'AnimeDao - Free anime streaming (needs testing)',
  },
  {
    id: 'animekisa',
    name: 'AnimeKisa',
    route: 'animekisa',
    infoFormat: 'path',
    priority: 18,
    enabled: false,
    description: 'AnimeKisa - Alternative anime streaming (needs testing)',
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    route: 'bilibili',
    infoFormat: 'path',
    priority: 19,
    enabled: false,
    description: 'Bilibili - Chinese video platform with anime (needs testing)',
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    route: 'crunchyroll',
    infoFormat: 'path',
    priority: 20,
    enabled: false,
    description: 'Crunchyroll - Official streaming (may require auth, needs testing)',
  },
];

/**
 * Get enabled providers sorted by priority
 */
export function getEnabledProviders(): ConsumetProvider[] {
  return CONSUMET_PROVIDERS.filter(p => p.enabled).sort((a, b) => a.priority - b.priority);
}

/**
 * Get provider by ID
 */
export function getProviderById(id: string): ConsumetProvider | undefined {
  return CONSUMET_PROVIDERS.find(p => p.id === id);
}

