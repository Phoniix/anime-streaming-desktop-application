/**
 * Consumet API Service
 * Handles provider-specific operations like search and ID mapping
 */

import { getEnabledProviders, type ConsumetProvider } from './consumetProviders';
import type { Anime } from '../../types/index';

const CONSUMET_BASE_URL = 'http://localhost:3001';
const FETCH_TIMEOUT = 20000; // 20 seconds (AnimeUnity info endpoint can take 3-4 seconds)

/**
 * Fetch with timeout wrapper
 */
async function fetchWithTimeout(url: string, timeout: number = FETCH_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeout}ms`);
    }
    throw error;
  }
}

export interface ConsumetSearchResult {
  id: string;
  title: string;
  image?: string;
  rating?: number;
  [key: string]: any;
}

export interface ConsumetAnimeInfo {
  id: string;
  title: string;
  description?: string;
  image?: string;
  episodes?: Array<{
    id: string;
    number: number;
    title?: string;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface ProviderAnimeData {
  provider: ConsumetProvider;
  animeId: string;
  animeInfo?: ConsumetAnimeInfo;
}

/**
 * Search for anime across all providers
 */
export async function searchAnimeInProvider(
  provider: ConsumetProvider,
  query: string
): Promise<ConsumetSearchResult[]> {
  try {
    const searchUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/${encodeURIComponent(query)}`;
    console.log(`[ConsumetService] Searching ${provider.id} for: "${query}"`);
    const response = await fetchWithTimeout(searchUrl, 10000); // 10s timeout for search
    
    if (!response.ok) {
      console.warn(`[ConsumetService] Search failed for ${provider.id}: ${response.status}`);
      return [];
    }

    const data = await response.json();
    console.log(`[ConsumetService] ${provider.id} search returned ${data.results?.length || data.length || 0} results`);
    
    // Different providers return different structures
    if (data.results && Array.isArray(data.results)) {
      return data.results;
    } else if (Array.isArray(data)) {
      return data;
    } else if (data.id) {
      // Single result
      return [data];
    }
    
    return [];
  } catch (error) {
    console.error(`[ConsumetService] Error searching ${provider.id}:`, error);
    return [];
  }
}

/**
 * Get anime info from a specific provider
 */
/**
 * Get anime info from a specific provider with retry logic
 */
export async function getAnimeInfoFromProvider(
  provider: ConsumetProvider,
  animeId: string,
  retries: number = 1
): Promise<ConsumetAnimeInfo | null> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      let infoUrl: string;
      
      if (provider.infoFormat === 'path') {
        infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info/${encodeURIComponent(animeId)}`;
      } else {
        infoUrl = `${CONSUMET_BASE_URL}/anime/${provider.route}/info?id=${encodeURIComponent(animeId)}`;
      }
      
      if (attempt > 0) {
        console.log(`[ConsumetService] Retry ${attempt}/${retries} fetching info from ${provider.id} for ${animeId}`);
      } else {
        console.log(`[ConsumetService] Fetching info from ${provider.id} for ${animeId}`);
      }
      
      const response = await fetchWithTimeout(infoUrl, FETCH_TIMEOUT);
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        const errorMsg = `Info fetch failed for ${provider.id}: ${response.status} - ${errorText.substring(0, 100)}`;
        console.warn(`[ConsumetService] ${errorMsg}`);
        
        // Don't retry on 404 (anime not found)
        if (response.status === 404) {
          return null;
        }
        
        // Retry on server errors
        if (response.status >= 500 && attempt < retries) {
          lastError = new Error(errorMsg);
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1))); // Exponential backoff
          continue;
        }
        
        return null;
      }

      const data = await response.json();
      
      // Check if the response indicates an error
      if (data.error || data.statusCode >= 400) {
        console.warn(`[ConsumetService] Info endpoint returned error for ${provider.id}:`, data);
        return null;
      }
      
      // Validate response structure
      if (!data.id || !data.episodes) {
        console.warn(`[ConsumetService] Info response missing required fields for ${provider.id}:`, {
          hasId: !!data.id,
          hasEpisodes: !!data.episodes,
          episodesCount: data.episodes?.length || 0
        });
        // Still return it - might have episodes in a different structure
      }
      
      const episodesCount = Array.isArray(data.episodes) ? data.episodes.length : 0;
      console.log(`[ConsumetService] ✅ ${provider.id} info fetched successfully - ${episodesCount} episodes`);
      
      return data;
    } catch (error: any) {
      lastError = error;
      const errorMsg = error.message || 'Unknown error';
      console.error(`[ConsumetService] Error fetching info from ${provider.id} (attempt ${attempt + 1}/${retries + 1}):`, errorMsg);
      
      // Retry on timeout or network errors
      if (attempt < retries && (errorMsg.includes('timeout') || errorMsg.includes('network') || errorMsg.includes('fetch'))) {
        console.log(`[ConsumetService] Will retry...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1))); // Exponential backoff
        continue;
      }
      
      return null;
    }
  }
  
  console.error(`[ConsumetService] All ${retries + 1} attempts failed for ${provider.id}:`, lastError?.message);
  return null;
}

/**
 * Find anime across all providers by searching with the anime title
 * Returns the best match for each provider
 */
export async function findAnimeInProviders(
  anime: Anime
): Promise<ProviderAnimeData[]> {
  const providers = getEnabledProviders();
  const searchQuery = anime.title;
  
  const results: ProviderAnimeData[] = [];

  // Search all providers in parallel
  const searchPromises = providers.map(async (provider) => {
    try {
      const searchResults = await searchAnimeInProvider(provider, searchQuery);
      
      if (searchResults.length > 0) {
        // Take the first result as the best match
        const bestMatch = searchResults[0];
        
            // Get full anime info with retry logic (especially important for AnimeUnity)
        const animeInfo = await getAnimeInfoFromProvider(provider, bestMatch.id, 1); // 1 retry
        
        // Log if info fetch failed
        if (!animeInfo) {
          console.warn(`[ConsumetService] Failed to fetch anime info from ${provider.id} for "${bestMatch.title}" (ID: ${bestMatch.id})`);
          console.warn(`[ConsumetService] Will still return provider data but episode lookups may fail`);
        }
        
        return {
          provider,
          animeId: bestMatch.id,
          animeInfo: animeInfo || undefined, // Can be undefined if fetch failed
        };
      }
      
      return null;
    } catch (error) {
      console.error(`[ConsumetService] Error finding anime in ${provider.id}:`, error);
      return null;
    }
  });

  const providerResults = await Promise.all(searchPromises);
  
  // Filter out null results and ensure proper typing
  const validResults: ProviderAnimeData[] = [];
  for (const result of providerResults) {
    if (result !== null) {
      validResults.push(result);
    }
  }
  return validResults;
}

/**
 * Get provider-specific episode ID for a given episode number
 * @param cachedAnimeInfo - Optional cached anime info to avoid refetching (improves performance and reliability)
 */
export async function getEpisodeIdFromProvider(
  provider: ConsumetProvider,
  animeId: string,
  episodeNumber: number,
  cachedAnimeInfo?: ConsumetAnimeInfo
): Promise<string | null> {
  try {
    let animeInfo = cachedAnimeInfo;
    
    // Try to find episode in cached info first
    if (animeInfo && animeInfo.episodes && Array.isArray(animeInfo.episodes)) {
      // Find episode by number (1-based)
      const episode = animeInfo.episodes.find((ep: any) => ep.number === episodeNumber);
      
      if (episode && episode.id) {
        return episode.id;
      }

      // Fallback: try to find by index (episodeNumber - 1)
      if (animeInfo.episodes[episodeNumber - 1]?.id) {
        return animeInfo.episodes[episodeNumber - 1].id;
      }
      
      // If cached info exists but episode not found, it might be incomplete
      // Fall through to fetch fresh data as fallback
    }
    
    // If no cached info or episode not found in cache, fetch fresh data
    // This handles cases where cached info is incomplete or missing
    console.log(`[ConsumetService] Fetching fresh anime info from ${provider.id} for episode ${episodeNumber} (cached info was ${cachedAnimeInfo ? 'incomplete' : 'missing'})`);
    animeInfo = await getAnimeInfoFromProvider(provider, animeId, 1); // 1 retry for episode lookups
    
    if (!animeInfo) {
      console.error(`[ConsumetService] Failed to fetch anime info from ${provider.id} for anime ${animeId}`);
      return null;
    }
    
    if (!animeInfo.episodes || !Array.isArray(animeInfo.episodes)) {
      console.warn(`[ConsumetService] No episodes array in response from ${provider.id} for anime ${animeId}`);
      return null;
    }
    
    if (animeInfo.episodes.length === 0) {
      console.warn(`[ConsumetService] Empty episodes array from ${provider.id} for anime ${animeId}`);
      return null;
    }

    // Find episode by number (1-based)
    const episode = animeInfo.episodes.find((ep: any) => ep.number === episodeNumber);
    
    if (episode && episode.id) {
      return episode.id;
    }

    // Fallback: try to find by index (episodeNumber - 1)
    if (animeInfo.episodes[episodeNumber - 1]?.id) {
      return animeInfo.episodes[episodeNumber - 1].id;
    }

    return null;
  } catch (error) {
    console.error(`[ConsumetService] Error getting episode ID from ${provider.id}:`, error);
    return null;
  }
}

