import { Episode } from '../../types/index';
import { AnimeService } from './AnimeService';

/**
 * Generate episode list from anime data
 * AniList doesn't provide episode-by-episode data, so we generate it
 * Video sources are fetched separately via Consumet providers when needed
 */
function generateEpisodes(animeId: string, totalEpisodes: number): Episode[] {
  const episodes: Episode[] = [];
  
  for (let i = 1; i <= totalEpisodes; i++) {
    episodes.push({
      id: `${animeId}-ep-${i}`,
      animeId: animeId,
      number: i,
      title: `Episode ${i}`,
      thumbnail: undefined,
      duration: undefined,
      sources: [], // Sources are fetched separately via Consumet when needed
      subtitles: [],
    });
  }
  
  return episodes;
}

export class EpisodeService {
  /**
   * Get all episodes for an anime
   * Since AniList doesn't provide episode-by-episode data,
   * we fetch the anime details and generate episodes
   */
  static async getByAnimeId(animeId: string): Promise<Episode[]> {
    try {
      // Fetch anime details to get total episode count
      const anime = await AnimeService.getById(animeId);
      
      if (!anime) {
        console.warn(`Anime not found: ${animeId}`);
        return [];
      }
      
      // Handle case where episodes is 0 or null (ongoing anime)
      if (anime.totalEpisodes === 0) {
        // For ongoing anime, generate a reasonable number of episodes
        // Users can still navigate to episodes that exist
        // We'll generate up to 100 episodes initially, or use a default
        const defaultEpisodes = anime.status === 'ongoing' ? 100 : 0;
        
        if (defaultEpisodes === 0) {
          console.warn(`No episodes available for anime ${animeId} (status: ${anime.status})`);
          return [];
        }
        
        console.log(`Anime ${animeId} has no episode count. Generating ${defaultEpisodes} episodes for ongoing anime.`);
        return generateEpisodes(animeId, defaultEpisodes);
      }
      
      // Generate episodes (sources fetched separately via Consumet)
      return generateEpisodes(animeId, anime.totalEpisodes);
    } catch (error) {
      console.error('Error fetching episodes by anime ID:', error);
      return [];
    }
  }

  /**
   * Get a specific episode by ID
   */
  static async getById(animeId: string, episodeId: string): Promise<Episode> {
    try {
      // Extract episode number from episodeId (format: {animeId}-ep-{number})
      const episodeNumber = parseInt(episodeId.split('-ep-')[1] || episodeId, 10);
      
      if (isNaN(episodeNumber)) {
        throw new Error(`Invalid episode ID: ${episodeId}`);
      }
      
      // Fetch anime to verify it exists
      const anime = await AnimeService.getById(animeId);
      
      if (episodeNumber < 1 || episodeNumber > anime.totalEpisodes) {
        throw new Error(`Episode ${episodeNumber} not found for anime ${animeId}`);
      }
      
      // Generate the specific episode (sources fetched separately via Consumet)
      return {
        id: episodeId,
        animeId: animeId,
        number: episodeNumber,
        title: `Episode ${episodeNumber}`,
        thumbnail: undefined,
        duration: undefined,
        sources: [], // Sources are fetched separately via Consumet when needed
        subtitles: [],
      };
    } catch (error) {
      console.error('Error fetching episode by ID:', error);
      throw error;
    }
  }
}
