/**
 * Service for managing watch history and playback state persistence
 * Uses localStorage to persist data across sessions
 */

export interface WatchHistoryEntry {
  animeId: string;
  episodeId: string;
  episodeNumber: number;
  lastWatchedTime: number; // Position in seconds
  duration: number; // Total duration in seconds
  watchedAt: number; // Timestamp when last watched
}

interface WatchHistory {
  [animeId: string]: {
    lastEpisodeId: string;
    lastEpisodeNumber: number;
    episodes: {
      [episodeId: string]: {
        lastWatchedTime: number;
        duration: number;
        watchedAt: number;
      };
    };
  };
}

const STORAGE_KEY = 'anime-watch-history';
const UPDATE_INTERVAL = 5000; // Update position every 5 seconds

/**
 * Get all watch history from localStorage
 */
function getWatchHistory(): WatchHistory {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('[WatchHistoryService] Error reading watch history:', error);
    return {};
  }
}

/**
 * Save watch history to localStorage
 */
function saveWatchHistory(history: WatchHistory): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('[WatchHistoryService] Error saving watch history:', error);
  }
}

/**
 * Update watch position for an episode
 */
export function updateWatchPosition(
  animeId: string,
  episodeId: string,
  episodeNumber: number,
  currentTime: number,
  duration: number
): void {
  const history = getWatchHistory();
  
  if (!history[animeId]) {
    history[animeId] = {
      lastEpisodeId: episodeId,
      lastEpisodeNumber: episodeNumber,
      episodes: {},
    };
  }
  
  history[animeId].lastEpisodeId = episodeId;
  history[animeId].lastEpisodeNumber = episodeNumber;
  
  if (!history[animeId].episodes[episodeId]) {
    history[animeId].episodes[episodeId] = {
      lastWatchedTime: 0,
      duration: 0,
      watchedAt: Date.now(),
    };
  }
  
  history[animeId].episodes[episodeId].lastWatchedTime = currentTime;
  history[animeId].episodes[episodeId].duration = duration;
  history[animeId].episodes[episodeId].watchedAt = Date.now();
  
  saveWatchHistory(history);
}

/**
 * Get watch position for an episode
 */
export function getWatchPosition(animeId: string, episodeId: string): number | null {
  const history = getWatchHistory();
  const episodeData = history[animeId]?.episodes[episodeId];
  
  if (!episodeData) {
    return null;
  }
  
  // Only return position if it's less than 90% of duration (avoid showing end credits)
  const resumeThreshold = episodeData.duration * 0.9;
  if (episodeData.lastWatchedTime >= resumeThreshold) {
    return null;
  }
  
  // Only resume if watched within last 30 days
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  if (episodeData.watchedAt < thirtyDaysAgo) {
    return null;
  }
  
  return episodeData.lastWatchedTime;
}

/**
 * Get last watched episode for an anime
 */
export function getLastWatchedEpisode(animeId: string): { episodeId: string; episodeNumber: number } | null {
  const history = getWatchHistory();
  const animeData = history[animeId];
  
  if (!animeData) {
    return null;
  }
  
  return {
    episodeId: animeData.lastEpisodeId,
    episodeNumber: animeData.lastEpisodeNumber,
  };
}

/**
 * Get watch history entry for an episode
 */
export function getWatchHistoryEntry(animeId: string, episodeId: string): WatchHistoryEntry | null {
  const history = getWatchHistory();
  const animeData = history[animeId];
  const episodeData = animeData?.episodes[episodeId];
  
  if (!episodeData) {
    return null;
  }
  
  return {
    animeId,
    episodeId,
    episodeNumber: animeData.lastEpisodeNumber,
    lastWatchedTime: episodeData.lastWatchedTime,
    duration: episodeData.duration,
    watchedAt: episodeData.watchedAt,
  };
}

/**
 * Clear watch history for an anime
 */
export function clearWatchHistory(animeId: string): void {
  const history = getWatchHistory();
  delete history[animeId];
  saveWatchHistory(history);
}

/**
 * Clear all watch history
 */
export function clearAllWatchHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Get update interval for position updates
 */
export function getUpdateInterval(): number {
  return UPDATE_INTERVAL;
}

