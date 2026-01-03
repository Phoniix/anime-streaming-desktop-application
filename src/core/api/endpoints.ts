// API Endpoints Configuration
// Note: AniList API uses GraphQL queries (see queries/anilistQueries.ts)
// Cinetaro API uses direct URLs (see services/StreamingService.ts)

// Legacy endpoints - kept for backward compatibility if needed
// All new code should use GraphQL queries or StreamingService
export const API_ENDPOINTS = {
    // These are no longer used - AniList uses GraphQL
    // Kept for reference only
    ANIME: {
        LIST: '/top/anime',
        DETAIL: (id: string) => `/anime/${id}`,
        TRENDING: '/top/anime?filter=airing',
        POPULAR: '/top/anime?filter=bypopularity',
        SEARCH: '/anime',
    },
    EPISODE: {
        LIST: (animeId: string) => `/anime/${animeId}/episodes`,
        DETAIL: (animeId: string, episodeId: string) => 
            `/anime/${animeId}/episodes/${episodeId}`,
    },
} as const;