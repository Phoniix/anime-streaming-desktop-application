import type { Anime, LoadingState } from "@/core/types";

export interface AnimeState {
    // State
    animeList: Anime[];
    currentAnime: Anime | null;
    trendingAnime: Anime[];
    popularAnime: Anime[];
    searchResults: Anime[];
    loading: LoadingState;
    error: string | null;
    searchQuery: string;

    // Actions
    setAnimeList: (anime: Anime[]) => void;
    setCurrentAnime: (anime: Anime | null) => void;
    setTrendingAnime: (anime: Anime[]) => void;
    setPopularAnime: (anime: Anime[]) => void;
    setSearchResults: (anime: Anime[]) => void;
    setLoading: (loading: LoadingState) => void;
    setError: (error: string | null) => void;
    setSearchQuery: (query: string) => void;
    clearError: () => void;
}

export const animeSlice = (set: any, get: any): AnimeState => ({
    // Initial state
    animeList: [],
    currentAnime: null,
    trendingAnime: [],
    popularAnime: [],
    searchResults: [],
    loading: 'idle',
    error: null,
    searchQuery: '',

    // Actions
    setAnimeList: (anime) => set({ animeList: anime }),
    setCurrentAnime: (anime) => set({ currentAnime: anime }),
    setTrendingAnime: (anime) => set({ trendingAnime: anime }),
    setPopularAnime: (anime) => set({ popularAnime: anime }),
    setSearchResults: (anime) => set({ searchResults: anime }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setSearchQuery: (query) => set({ searchQuery: query }),
    clearError: () => set({ error: null }),
});