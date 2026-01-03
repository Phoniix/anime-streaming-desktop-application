import type { PlayerState } from "@/core/types";

export interface PlayerSlice extends PlayerState {
    // Actions
    setIsPlaying: (isPlaying: boolean) => void;
    setCurrentTime: (time: number) => void;
    setDuration: (duration: number) => void;
    setVolume: (volume: number) => void;
    setIsMuted: (isMuted: boolean) => void;
    setPlaybackRate: (rate: number) => void;
    setQuality: (quality: string) => void;
    setIsFullscreen: (isFullscreen: boolean) => void;
    setCurrentEpisode: (episodeId: string | null) => void;
    setCurrentAnimeId: (animeId: string | null) => void;
    reset: () => void;
}

export const playerSlice = (set: any, get: any): PlayerSlice => ({
    // Initial State
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    playbackRate: 1,
    quality: 'auto',
  isFullscreen: false,
  currentEpisode: null,
  currentAnimeId: null,

  // Actions
    setIsPlaying: (isPlaying) => set({ isPlaying }),
    setCurrentTime: (time) => set({ currentTime: time }),
    setDuration: (duration) => set({ duration }),
    setVolume: (volume) => set({ volume }),
    setIsMuted: (isMuted) => set({ isMuted }),
    setPlaybackRate: (rate) => set({ playbackRate: rate }),
    setQuality: (quality) => set({ quality }),
    setIsFullscreen: (isFullscreen) => set({ isFullscreen }),
  setCurrentEpisode: (episodeId) => set({ currentEpisode: episodeId }),
  setCurrentAnimeId: (animeId) => set({ currentAnimeId: animeId }),
  reset: () =>
        set({
            isPlaying: false,
            currentTime: 0,
            duration: 0,
            volume: 1,
            isMuted: false,
            playbackRate: 1,
            quality: 'auto',
      isFullscreen: false,
      currentEpisode: null,
      currentAnimeId: null,
    }),
});