/**
 * Utility to map AniList anime titles to GogoAnime IDs
 * 
 * Consumet API uses GogoAnime IDs (e.g., "naruto", "one-piece")
 * while we use AniList IDs (numeric) for metadata
 * 
 * This utility helps convert between the two by matching titles
 */

import { Anime } from '../types/index';

/**
 * Normalize anime title for matching
 * Removes special characters, converts to lowercase, handles common variations
 */
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Common title variations and their GogoAnime IDs
 * This helps with anime that have different names on different platforms
 */
const TITLE_MAPPINGS: Record<string, string> = {
  'one-piece': 'one-piece',
  'naruto': 'naruto',
  'naruto-shippuden': 'naruto-shippuden',
  'demon-slayer': 'kimetsu-no-yaiba',
  'attack-on-titan': 'shingeki-no-kyojin',
  'my-hero-academia': 'boku-no-hero-academia',
  'dragon-ball': 'dragon-ball',
  'dragon-ball-z': 'dragon-ball-z',
  'dragon-ball-super': 'dragon-ball-super',
  'death-note': 'death-note',
  'fullmetal-alchemist': 'fullmetal-alchemist-brotherhood',
  'fma-brotherhood': 'fullmetal-alchemist-brotherhood',
  'hunter-x-hunter': 'hunter-x-hunter',
  'bleach': 'bleach',
  'fairy-tail': 'fairy-tail',
  'black-clover': 'black-clover',
  'jujutsu-kaisen': 'jujutsu-kaisen',
  'spy-x-family': 'spy-x-family',
  'chainsaw-man': 'chainsaw-man',
};

/**
 * Map AniList anime to GogoAnime ID
 * 
 * Strategy:
 * 1. Check explicit mappings first
 * 2. Try normalizing the title
 * 3. Fall back to searching Consumet API
 * 
 * @param anime - AniList anime object
 * @returns GogoAnime ID or null if not found
 */
export async function mapAniListToGogoAnime(anime: Anime): Promise<string | null> {
  // Get the title (prefer romaji, fallback to english)
  const title = anime.title || '';
  
  // Normalize the title
  const normalized = normalizeTitle(title);
  
  // Check explicit mappings first
  if (TITLE_MAPPINGS[normalized]) {
    return TITLE_MAPPINGS[normalized];
  }
  
  // Try the normalized title directly (many anime match this way)
  // For now, return the normalized title as a best guess
  // In production, you might want to search Consumet API to verify
  return normalized || null;
}

/**
 * Search for GogoAnime ID using Consumet API
 * This is a fallback when direct mapping fails
 * 
 * @param title - Anime title to search for
 * @returns GogoAnime ID or null if not found
 */
export async function searchGogoAnimeId(title: string): Promise<string | null> {
  try {
    const normalized = normalizeTitle(title);
    const searchUrl = `http://localhost:3001/anime/gogoanime/${encodeURIComponent(normalized)}`;
    
    const response = await fetch(searchUrl);
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    
    // Consumet search can return either:
    // 1. Array of results: { results: [...] }
    // 2. Direct result: { id: "...", title: "..." }
    
    if (data.results && Array.isArray(data.results) && data.results.length > 0) {
      // Return the first result's ID
      return data.results[0].id || null;
    } else if (data.id) {
      // Direct result
      return data.id;
    }
    
    return null;
  } catch (error) {
    console.error('Error searching GogoAnime ID:', error);
    return null;
  }
}

/**
 * Get GogoAnime ID for an anime (with fallback to search)
 * 
 * @param anime - AniList anime object
 * @returns GogoAnime ID or null if not found
 */
export async function getGogoAnimeId(anime: Anime): Promise<string | null> {
  // Try direct mapping first
  const mappedId = await mapAniListToGogoAnime(anime);
  if (mappedId) {
    return mappedId;
  }
  
  // Fallback to API search
  return await searchGogoAnimeId(anime.title);
}

