import graphqlClient from '../graphqlClient';
import { ANILIST_QUERIES } from '../queries/anilistQueries';
import {
  Anime,
  AnimeListResponse,
  PaginationParams,
  SearchParams,
} from '../../types/index';

// Transform AniList API response to our Anime format
function transformAnimeData(apiAnime: any): Anime {
  // Extract genre names (AniList returns array of strings)
  const genres = apiAnime.genres || [];
  
  // Map AniList status to our status format
  const statusMap: Record<string, 'ongoing' | 'completed' | 'upcoming'> = {
    'RELEASING': 'ongoing',
    'FINISHED': 'completed',
    'NOT_YET_RELEASED': 'upcoming',
    'CANCELLED': 'completed',
    'HIATUS': 'ongoing',
  };
  const status = statusMap[apiAnime.status] || 'completed';
  
  // Get title (prefer romaji, fallback to english)
  const title = apiAnime.title?.romaji || apiAnime.title?.english || apiAnime.title?.native || 'Unknown';
  
  // Get cover image (prefer extraLarge, fallback to large)
  const coverImage = apiAnime.coverImage?.extraLarge || 
                     apiAnime.coverImage?.large || 
                     '';
  
  // Get banner image
  const bannerImage = apiAnime.bannerImage || undefined;
  
  // Get year from startDate
  const year = apiAnime.startDate?.year || 0;
  
  // Convert rating from 0-100 scale to 0-10 scale (optional)
  const rating = apiAnime.averageScore ? apiAnime.averageScore / 10 : undefined;
  
  // Clean description (remove HTML tags if present)
  let description = apiAnime.description || '';
  if (description) {
    // Remove basic HTML tags
    description = description.replace(/<[^>]*>/g, '').trim();
    // Limit length
    if (description.length > 500) {
      description = description.substring(0, 500) + '...';
    }
  }
  
  // Handle episodes: AniList returns null for ongoing anime
  // For ongoing anime, we'll use a default large number or handle it in EpisodeService
  let totalEpisodes = apiAnime.episodes;
  if (totalEpisodes === null || totalEpisodes === undefined) {
    // For ongoing anime, use a reasonable default
    // EpisodeService will handle generating episodes
    // We'll use a large number to allow episode generation
    totalEpisodes = status === 'ongoing' ? 1000 : 0;
  }
  
  return {
    id: String(apiAnime.id),
    title,
    description,
    coverImage,
    bannerImage,
    genres,
    year,
    status,
    rating,
    totalEpisodes,
  };
}

interface AniListPageResponse {
  Page: {
    pageInfo: {
      total: number;
      currentPage: number;
      lastPage: number;
      hasNextPage: boolean;
      perPage: number;
    };
    media: any[];
  };
}

interface AniListMediaResponse {
  Media: any;
}

export class AnimeService {
  static async getTrending(): Promise<Anime[]> {
    try {
      const response = await graphqlClient.query<AniListPageResponse>(
        ANILIST_QUERIES.GET_TRENDING,
        { page: 1, perPage: 20 }
      );
      
      const media = response.Page?.media || [];
      return media.map(transformAnimeData);
    } catch (error) {
      console.error('Error fetching trending anime:', error);
      return [];
    }
  }

  static async getPopular(params?: PaginationParams): Promise<AnimeListResponse> {
    try {
      const page = params?.page || 1;
      const perPage = params?.pageSize || 20;
      
      const response = await graphqlClient.query<AniListPageResponse>(
        ANILIST_QUERIES.GET_POPULAR,
        { page, perPage }
      );
      
      const pageInfo = response.Page?.pageInfo;
      const media = response.Page?.media || [];
      
      return {
        data: media.map(transformAnimeData),
        total: pageInfo?.total || media.length,
        page: pageInfo?.currentPage || page,
        pageSize: pageInfo?.perPage || perPage,
      };
    } catch (error) {
      console.error('Error fetching popular anime:', error);
      return {
        data: [],
        total: 0,
        page: params?.page || 1,
        pageSize: params?.pageSize || 20,
      };
    }
  } 

  static async getById(id: string): Promise<Anime> {
    try {
      const anilistId = parseInt(id, 10);
      
      if (isNaN(anilistId)) {
        throw new Error(`Invalid anime ID: ${id}. Expected a number.`);
      }
      
      console.log('Fetching anime from AniList with ID:', anilistId);
      
      const response = await graphqlClient.query<AniListMediaResponse>(
        ANILIST_QUERIES.GET_BY_ID,
        { id: anilistId }
      );
      
      console.log('AniList response:', response);
      
      if (!response || !response.Media) {
        throw new Error(`Anime with ID ${id} not found in AniList`);
      }
      
      const anime = transformAnimeData(response.Media);
      console.log('Transformed anime:', anime);
      
      return anime;
    } catch (error) {
      console.error('Error fetching anime by ID:', id, error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(`Failed to fetch anime: ${error}`);
    }
  }

  static async search(params: SearchParams): Promise<AnimeListResponse> {
    try {
      const response = await graphqlClient.query<AniListPageResponse>(
        ANILIST_QUERIES.SEARCH,
        { 
          search: params.query,
          page: 1,
          perPage: 20
        }
      );
      
      const pageInfo = response.Page?.pageInfo;
      const media = response.Page?.media || [];
      
      return {
        data: media.map(transformAnimeData),
        total: pageInfo?.total || media.length,
        page: pageInfo?.currentPage || 1,
        pageSize: pageInfo?.perPage || 20,
      };
    } catch (error) {
      console.error('Error searching anime:', error);
      return {
        data: [],
        total: 0,
        page: 1,
        pageSize: 20,
      };
    }
  }

  static async getList(params?: PaginationParams): Promise<AnimeListResponse> {
    try {
      const page = params?.page || 1;
      const perPage = params?.pageSize || 20;
      
      const response = await graphqlClient.query<AniListPageResponse>(
        ANILIST_QUERIES.GET_LIST,
        { page, perPage }
      );
      
      const pageInfo = response.Page?.pageInfo;
      const media = response.Page?.media || [];
      
      return {
        data: media.map(transformAnimeData),
        total: pageInfo?.total || media.length,
        page: pageInfo?.currentPage || page,
        pageSize: pageInfo?.perPage || perPage,
      };
    } catch (error) {
      console.error('Error fetching anime list:', error);
      return {
        data: [],
        total: 0,
        page: params?.page || 1,
        pageSize: params?.pageSize || 20,
      };
    }
  }
}
