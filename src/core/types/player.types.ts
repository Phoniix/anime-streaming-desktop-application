export interface PlayerState {
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    volume: number;
    isMuted: boolean;
    playbackRate: number;
    quality: string;
    isFullscreen: boolean;
    currentEpisode: string | null;
    currentAnimeId: string | null;
}

export interface PlayerControls {
    play: () => void;
    pause: () => void;
    seek: (time: number) => void;
    setVolume: (volume: number) => void;
    toggleMute: () => void;
    setPlaybackRate: (rate: number) => void;
    setQuality: (quality: string) => void;
    toggleFullscreen: () => void;
}