/**
 * Streaming Service for Consumet API
 * Supports multiple providers with automatic ID mapping
 */

import { VideoSource } from '../../types/index';
import { Anime } from '../../types/index';
import { 
  getEnabledProviders, 
  type ConsumetProvider,
  getProviderById 
} from './consumetProviders';
import {
  findAnimeInProviders,
  getEpisodeIdFromProvider,
  type ProviderAnimeData,
} from './ConsumetService';

const CONSUMET_BASE_URL = 'http://localhost:3001';

export interface StreamingOptions {
  episode: number;
  type?: 'sub' | 'dub';
}

export interface ConsumetStreamingResponse {
  headers: {
    Referer: string;
  };
  sources: Array<{
    url: string;
    quality: string;
    isM3U8?: boolean;
  }>;
  subtitles?: Array<{
    url: string;
    lang: string;
  }>;
}

export interface StreamingResult {
  sources: VideoSource[];
  provider: ConsumetProvider | null;
  error?: string;
}

// Cache for provider anime data (maps AniList ID -> ProviderAnimeData[])
const animeDataCache = new Map<string, ProviderAnimeData[]>();

/**
 * Get cached or fetch provider anime data
 */
async function getProviderAnimeData(anime: Anime): Promise<ProviderAnimeData[]> {
  const cacheKey = anime.id;
  
  if (animeDataCache.has(cacheKey)) {
    return animeDataCache.get(cacheKey)!;
  }

  const providerData = await findAnimeInProviders(anime);
  animeDataCache.set(cacheKey, providerData);
  
  return providerData;
}

/**
 * Get video sources from a specific provider
 * @param cachedAnimeInfo - Optional cached anime info to avoid refetching (improves performance and reliability)
 */
async function getVideoSourcesFromProvider(
  provider: ConsumetProvider,
  animeId: string,
  episodeNumber: number,
  cachedAnimeInfo?: ConsumetAnimeInfo
): Promise<VideoSource[]> {
  try {
    // Get episode ID for this provider, using cached info if available
    const episodeId = await getEpisodeIdFromProvider(provider, animeId, episodeNumber, cachedAnimeInfo);
    
    if (!episodeId) {
      console.warn(`[StreamingService] No episode ID found for ${provider.id} episode ${episodeNumber}`);
      // Return empty array - caller will handle the error message
      return [];
    }

    // Fetch streaming links
    const watchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/watch/${encodeURIComponent(episodeId)}`;
    
    console.log(`[StreamingService] Fetching from ${provider.id}: ${watchUrl}`);
    
    // Fetch with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout for watch endpoint
    
    let response: Response;
    try {
      response = await fetch(watchUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        console.warn(`[StreamingService] ${provider.id} watch request timed out after 15s`);
        return [];
      }
      throw error;
    }
    
    if (!response.ok) {
      console.warn(`[StreamingService] ${provider.id} failed: ${response.status} ${response.statusText}`);
      return [];
    }

    const data: ConsumetStreamingResponse = await response.json();

    if (!data.sources || data.sources.length === 0) {
      console.warn(`[StreamingService] ${provider.id} returned no sources`);
      return [];
    }

    // Transform Consumet sources to our VideoSource format
    const videoSources: VideoSource[] = data.sources.map((source) => {
      // Determine video type based on URL extension or isM3U8 flag
      let type: 'hls' | 'mp4' | 'dash' = 'mp4';
      if (source.isM3U8 || source.url.includes('.m3u8')) {
        type = 'hls';
      } else if (source.url.includes('.mpd')) {
        type = 'dash';
      } else if (source.url.includes('.mp4')) {
        type = 'mp4';
      }

      return {
        quality: source.quality || 'auto',
        url: source.url,
        type,
        // Include Referer header if provided (critical for vixcloud.co and similar CDNs)
        referer: data.headers?.Referer,
      };
    });

    console.log(`[StreamingService] ${provider.id} returned ${videoSources.length} sources`);
    return videoSources;
  } catch (error) {
    console.error(`[StreamingService] Error fetching from ${provider.id}:`, error);
    return [];
  }
}

/**
 * Get video sources for an episode using a specific provider
 * @param anime - AniList anime object
 * @param providerId - Provider ID to use
 * @param options - Streaming options (episode, type)
 * @returns Streaming result with sources and provider info
 */
export async function getVideoSourcesFromSpecificProvider(
  anime: Anime,
  providerId: string,
  options: StreamingOptions
): Promise<StreamingResult> {
  const provider = getProviderById(providerId);
  
  if (!provider) {
    return {
      sources: [],
      provider: null,
      error: `Provider ${providerId} not found`,
    };
  }

  try {
    // Get provider-specific anime data
    const providerDataList = await getProviderAnimeData(anime);
    const providerData = providerDataList.find(pd => pd.provider.id === providerId);

    if (!providerData) {
      return {
        sources: [],
        provider,
        error: `Anime not found in ${provider.name}`,
      };
    }

    // Get video sources, passing cached animeInfo to avoid refetching
    // This is especially important for providers like AnimeUnity where the info endpoint can be unreliable
    const sources = await getVideoSourcesFromProvider(
      provider,
      providerData.animeId,
      options.episode,
      providerData.animeInfo  // Use cached animeInfo if available
    );

    if (sources.length === 0) {
      // Provide helpful error message when no sources found
      return {
        sources: [],
        provider,
        error: `Episode ${options.episode} not found in ${provider.name}. This may be due to the info endpoint failing or the episode not being available.`,
      };
    }

    return { sources, provider };
  } catch (error) {
    return {
      sources: [],
      provider,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get video sources trying providers in priority order
 * @param anime - AniList anime object
 * @param options - Streaming options (episode, type)
 * @param preferredProviderId - Optional preferred provider ID
 * @returns Streaming result with sources and provider info
 */
export async function getVideoSources(
  anime: Anime,
  options: StreamingOptions,
  preferredProviderId?: string
): Promise<StreamingResult> {
  const providers = getEnabledProviders();

  // Try preferred provider first if specified
  if (preferredProviderId) {
    const result = await getVideoSourcesFromSpecificProvider(anime, preferredProviderId, options);
    if (result.sources.length > 0) {
      return result;
    }
  }

  // Try providers in priority order
  for (const provider of providers) {
    // Skip if we already tried it
    if (provider.id === preferredProviderId) continue;

    const result = await getVideoSourcesFromSpecificProvider(anime, provider.id, options);
    if (result.sources.length > 0) {
      return result;
    }
  }

  // All providers failed
  return {
    sources: [],
    provider: null,
    error: 'No providers returned video sources',
  };
}

/**
 * Get available providers for an anime
 * @param anime - AniList anime object
 * @returns Array of providers that have this anime available
 */
export async function getAvailableProviders(anime: Anime): Promise<ConsumetProvider[]> {
  const providerDataList = await getProviderAnimeData(anime);
  return providerDataList.map(pd => pd.provider);
}

/**
 * Clear anime data cache (useful for refresh/reload)
 */
export function clearAnimeDataCache(animeId?: string): void {
  if (animeId) {
    animeDataCache.delete(animeId);
  } else {
    animeDataCache.clear();
  }
}

// Legacy methods for backward compatibility

/**
 * @deprecated Use getVideoSources instead
 */
export class StreamingService {
  static async getVideoSources(
    anime: Anime,
    options: StreamingOptions
  ): Promise<VideoSource[]> {
    const result = await getVideoSources(anime, options);
    return result.sources;
  }

  static getStreamingUrl(
    _anilistId: number,
    _options: StreamingOptions
  ): string {
    console.warn('[StreamingService] getStreamingUrl is deprecated');
    return '';
  }

  static getEmbedUrl(
    _anilistId: number,
    _options: StreamingOptions
  ): string {
    console.warn('[StreamingService] getEmbedUrl is deprecated');
    return '';
  }
}
