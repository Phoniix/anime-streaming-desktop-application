export interface Anime {
    id: string;
    title: string;
    description: string;
    coverImage: string;
    bannerImage?: string;
    genres: string[];
    year: number;
    status: 'ongoing' | 'completed' | 'upcoming';
    rating?: number;
    totalEpisodes: number;
}

export interface Episode {
    id: string;
    animeId: string;
    number: number;
    title: string;
    thumbnail?: string;
    duration?: number;
    sources: VideoSource[];
    subtitles?: Subtitle[];
}

export interface VideoSource {
    quality: string;
    url: string;
    type: 'hls' | 'mp4' | 'dash';
    referer?: string; // Referer header for CDN access (required for some providers like vixcloud.co)
}

export interface Subtitle {
    lang: string;
    url: string;
    label: string;
}

export interface AnimeListResponse {
    data: Anime[];
    total: number;
    page: number;
    pageSize: number;
}

export interface EpisodeListResponse {
    data: Episode[];
    animeId: string;
}