import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useStore } from "@/core/state/store";
import { AnimeService } from "@/core/api/services/AnimeService";
import { EpisodeService } from "@/core/api/services/EpisodeService";
import { getVideoSources, getAvailableProviders, type StreamingResult } from "@/core/api/services/StreamingService";
import { getEnabledProviders, type ConsumetProvider } from "@/core/api/services/consumetProviders";
import { updateWatchPosition, getWatchPosition, getUpdateInterval } from "@/core/services/WatchHistoryService";
import VideoPlayer from "@/app/components/video/VideoPlayer/VideoPlayer";
import ServerSwitcher from "@/app/components/video/ServerSwitcher/ServerSwitcher";
import QualitySelector from "@/app/components/video/QualitySelector/QualitySelector";
import LoadingSpinner from "@/app/components/common/LoadingSpinner/LoadingSpinner";
import type { Episode } from "@/core/types";
import './WatchPage.css';

export default function WatchPage() {
    const { animeId, episodeId } = useParams<{ animeId: string, episodeId?: string}>();
    const {
        currentAnime,
        setCurrentAnime,
        setCurrentAnimeId,
        setCurrentEpisode,
        loading,
        setLoading,
        error,
        setError,
        currentTime,
        duration,
    } = useStore();

    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [currentEpisode, setCurrentEpisodeLocal] = useState<Episode | null>(null);
    
    // Provider-related state
    const [selectedProvider, setSelectedProvider] = useState<ConsumetProvider | null>(null);
    const [availableProviders, setAvailableProviders] = useState<ConsumetProvider[]>([]);
    const [videoSources, setVideoSources] = useState<StreamingResult | null>(null);
    const [isLoadingSources, setIsLoadingSources] = useState(false);
    const [sourceError, setSourceError] = useState<string | null>(null);
    const [selectedQuality, setSelectedQuality] = useState<string>('auto');
    const [resumeTime, setResumeTime] = useState<number | null>(null);
    const [shouldResume, setShouldResume] = useState(false);
    
    // Track the last loaded episode/provider to prevent unnecessary reloads
    const lastLoadedKeyRef = useRef<string | null>(null);

    // Set default provider when available providers change
    useEffect(() => {
        if (availableProviders.length > 0 && !selectedProvider) {
            setSelectedProvider(availableProviders[0]);
        } else if (availableProviders.length > 0 && selectedProvider) {
            // Check if current provider is still available, if not switch to first available
            const isCurrentProviderAvailable = availableProviders.some(p => p.id === selectedProvider.id);
            if (!isCurrentProviderAvailable) {
                setSelectedProvider(availableProviders[0]);
            }
        }
    }, [availableProviders, selectedProvider]);

    // Fetch anime and episodes
    useEffect(() => {
        if (!animeId) return;

        const fetchData = async () => {
            setLoading('loading');
            setError(null);
            try {
                console.log('Fetching anime data for ID:', animeId);
                
                // Fetch anime first
                const anime = await AnimeService.getById(animeId);
                console.log('Anime fetched:', anime);
                
                if (!anime) {
                    throw new Error(`Anime with ID ${animeId} not found`);
                }

                setCurrentAnime(anime);
                setCurrentAnimeId(animeId);

                // Get available providers for this anime
                try {
                    const providers = await getAvailableProviders(anime);
                    if (providers.length === 0) {
                        console.warn(`No providers found for anime "${anime.title}". Using fallback providers.`);
                        setAvailableProviders(getEnabledProviders());
                    } else {
                        setAvailableProviders(providers);
                    }
                } catch (error) {
                    console.error('Error fetching available providers:', error);
                    // Fallback to all enabled providers if search fails
                    setAvailableProviders(getEnabledProviders());
                }

                // Fetch episodes (still using EpisodeService for episode list)
                const episodeList = await EpisodeService.getByAnimeId(animeId);
                console.log('Episodes fetched:', episodeList.length, episodeList);

                if (episodeList.length === 0) {
                    throw new Error(`No episodes found for anime ${animeId}. Total episodes: ${anime.totalEpisodes}`);
                }

                setEpisodes(episodeList);

                // Set current episode
                let episode;
                if (episodeId) {
                    episode = episodeList.find((ep) => ep.id === episodeId);
                    if (!episode) {
                        const episodeNum = parseInt(episodeId, 10);
                        if (!isNaN(episodeNum)) {
                            episode = episodeList.find((ep) => ep.number === episodeNum);
                        }
                    }
                } else {
                    episode = episodeList[0];
                }

                if (!episode) {
                    throw new Error(`Episode not found. Available episodes: ${episodeList.length}`);
                }

                console.log('Setting current episode:', episode);
                setCurrentEpisodeLocal(episode);
                setCurrentEpisode(episode.id);

                // Check for resume position
                if (animeId) {
                    const savedPosition = getWatchPosition(animeId, episode.id);
                    if (savedPosition !== null) {
                        setResumeTime(savedPosition);
                    } else {
                        setResumeTime(null);
                    }
                }

                setLoading('success');
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "Failed to load anime";
                console.error('Error in WatchPage:', err);
                setError(errorMessage);
                setLoading('error');
            }
        };

        fetchData();
    }, [animeId, episodeId, setCurrentAnime, setCurrentAnimeId, setCurrentEpisode, setLoading, setError]);

    // Load video sources when episode or provider changes
    useEffect(() => {
        if (!currentAnime || !currentEpisode || !selectedProvider) {
            return;
        }

        // Create a stable key for this episode/provider combination
        const episodeKey = `${currentAnime.id}-${currentEpisode.id}-${selectedProvider.id}`;
        
        // Skip if we already loaded sources for this exact episode/provider combination
        // This prevents unnecessary reloads when the component re-renders with the same data
        if (lastLoadedKeyRef.current === episodeKey) {
            // If we have valid sources, skip reload
            if (videoSources && videoSources.sources.length > 0) {
                console.log('[WatchPage] Skipping reload - sources already loaded for this episode/provider');
                return;
            }
            // If we don't have sources but the key matches, clear the ref to allow retry
            lastLoadedKeyRef.current = null;
        }

        const loadVideoSources = async () => {
            setIsLoadingSources(true);
            setSourceError(null);
            // Don't clear videoSources immediately - keep previous sources visible until new ones load
            // This prevents the flash/reset that happens when sources are cleared

            try {
                console.log(`[WatchPage] Loading video sources from ${selectedProvider.name} for episode ${currentEpisode.number}`);
                
                const result = await getVideoSources(
                    currentAnime,
                    { episode: currentEpisode.number },
                    selectedProvider.id
                );

                if (result.sources.length > 0) {
                    // Only update sources once we have valid data - this prevents the reset flash
                    setVideoSources(result);
                    // Track that we've loaded sources for this episode/provider
                    lastLoadedKeyRef.current = episodeKey;
                    // Set default quality to the first available (usually highest)
                    const defaultQuality = result.sources[0]?.quality || 'auto';
                    setSelectedQuality(defaultQuality);
                    setSourceError(null);
                    console.log(`[WatchPage] ✅ Loaded ${result.sources.length} video sources from ${result.provider?.name}`);
                } else {
                    // Only clear sources if we get an error - don't clear on loading
                    setVideoSources(null);
                    let errorMsg = result.error || `No video sources found in ${selectedProvider.name}`;
                    
                    // Provide more helpful error messages
                    if (errorMsg.includes('episode ID') || errorMsg.includes('No episode ID')) {
                        errorMsg = `${selectedProvider.name} info endpoint failed or timed out. This anime may not be available on ${selectedProvider.name}, or the service is temporarily unavailable. Try switching to a different server.`;
                    } else if (errorMsg.includes('timeout')) {
                        errorMsg = `${selectedProvider.name} request timed out. The server took too long to respond. Try switching to a different server or refreshing.`;
                    }
                    
                    setSourceError(errorMsg);
                    // Clear sources only on error
                    setVideoSources(null);
                    console.warn(`[WatchPage] ❌ ${errorMsg}`);
                }
            } catch (error) {
                let errorMessage = 'Failed to load video sources';
                
                if (error instanceof TypeError && error.message.includes('fetch')) {
                    errorMessage = 'Network error: Unable to connect to streaming server. Check your internet connection.';
                } else if (error instanceof Error) {
                    if (error.message.includes('timeout') || error.message.includes('Timeout')) {
                        errorMessage = `${selectedProvider?.name || 'Provider'} request timed out. The server took too long to respond. Try switching to a different server.`;
                    } else if (error.message.includes('CORS')) {
                        errorMessage = 'CORS error: Unable to load video due to security restrictions.';
                    } else {
                        errorMessage = `Error: ${error.message}`;
                    }
                }
                
                setSourceError(errorMessage);
                // Clear sources only on error
                setVideoSources(null);
                console.error('[WatchPage] Error loading video sources:', error);
            } finally {
                // CRITICAL: Always clear loading state, even if there was an error
                // This prevents infinite loading spinners
                setIsLoadingSources(false);
                console.log(`[WatchPage] Loading state cleared (finished loading sources)`);
            }
        };

        loadVideoSources();
    }, [currentAnime, currentEpisode, selectedProvider]);

    // Debug logging for video sources
    useEffect(() => {
        if (videoSources) {
            console.log('[WatchPage] Video sources loaded:', {
                provider: videoSources.provider?.name,
                sourcesCount: videoSources.sources.length,
                firstSource: videoSources.sources[0],
                url: videoSources.sources[0]?.url,
            });
        }
    }, [videoSources]);

    // Preload next episode's sources in the background (optimization)
    useEffect(() => {
        if (!currentAnime || !currentEpisode || !selectedProvider || !videoSources) return;
        
        // Only preload if we're not already loading and video is playing
        if (isLoadingSources) return;
        
        const nextEpisodeNumber = currentEpisode.number + 1;
        const nextEpisode = episodes.find(ep => ep.number === nextEpisodeNumber);
        
        if (!nextEpisode) return; // No next episode
        
        // Preload next episode's sources in the background (don't await)
        const preloadNextEpisode = async () => {
            try {
                console.log(`[WatchPage] Preloading next episode (${nextEpisodeNumber}) sources...`);
                await getVideoSources(
                    currentAnime,
                    { episode: nextEpisodeNumber },
                    selectedProvider.id
                );
                console.log(`[WatchPage] ✅ Preloaded next episode sources`);
            } catch (error) {
                // Silently fail - this is just an optimization
                console.debug('[WatchPage] Preload failed (expected):', error);
            }
        };
        
        // Small delay to avoid interfering with current playback
        const timeout = setTimeout(preloadNextEpisode, 2000);
        
        return () => clearTimeout(timeout);
    }, [currentAnime, currentEpisode, selectedProvider, videoSources, episodes, isLoadingSources]);

    // Save watch position periodically
    useEffect(() => {
        if (!currentAnime || !currentEpisode || !videoSources || videoSources.sources.length === 0) return;

        const interval = setInterval(() => {
            if (currentTime > 0 && duration > 0 && currentAnime.id) {
                updateWatchPosition(
                    currentAnime.id,
                    currentEpisode.id,
                    currentEpisode.number,
                    currentTime,
                    duration
                );
            }
        }, getUpdateInterval());

        return () => clearInterval(interval);
    }, [currentAnime, currentEpisode, videoSources, currentTime, duration]);

    // Debug logging (must be before any early returns)
    useEffect(() => {
        const selectedSource = videoSources?.sources.find(s => s.quality === selectedQuality);
        const videoUrl = selectedSource?.url || videoSources?.sources[0]?.url || '';
        
        console.log('[WatchPage] State check:', {
            isLoadingSources,
            hasVideoSources: !!videoSources,
            sourcesCount: videoSources?.sources.length || 0,
            videoUrl: videoUrl ? `${videoUrl.substring(0, 50)}...` : 'empty',
            sourceError,
        });
    }, [isLoadingSources, videoSources, selectedQuality, sourceError]);


    const handleResumeClick = () => {
        setShouldResume(true);
        setResumeTime(null); // Clear the resume prompt
        // The VideoPlayer will handle the seek via initialTime prop
    };

    const handleProviderChange = (provider: ConsumetProvider) => {
        console.log(`Switching to provider: ${provider.name}`);
        setSelectedProvider(provider);
        // Video sources will reload via useEffect
    };

    if (loading === 'loading') {
        return (
            <div className="watch-page">
                <LoadingSpinner size="large" />
            </div>
        );
    }

    if (loading === 'error') {
        return (
            <div className="watch-page">
                <div className="watch-page__error">
                    {error || 'Anime or episode not found'}
                    {animeId && <div style={{ marginTop: '10px', fontSize: '0.9em', opacity: 0.8 }}>
                        Anime ID: {animeId}
                    </div>}
                </div>
            </div>
        );
    }

    if (!currentAnime || !currentEpisode) {
        return (
            <div className="watch-page">
                <div className="watch-page__error">
                    Anime or episode not found
                    {animeId && <div style={{ marginTop: '10px', fontSize: '0.9em', opacity: 0.8 }}>
                        Anime ID: {animeId}, Episodes: {episodes.length}
                    </div>}
                </div>
            </div>
        );
    }

    // Get the URL for the selected quality
    const selectedSource = videoSources?.sources.find(s => s.quality === selectedQuality);
    const videoUrl = selectedSource?.url || videoSources?.sources[0]?.url || '';
    // Note: Referer headers are handled at Electron session level (see electron/main/window.ts)

    const handleQualityChange = (quality: string) => {
        setSelectedQuality(quality);
    };

    const formatTime = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="watch-page">
            <div className="watch-page__player-section">
                <div className="watch-page__player-container">
                    {isLoadingSources ? (
                        <div className="watch-page__loading-overlay">
                            <LoadingSpinner size="large" />
                            <p>Loading video sources from {selectedProvider?.name}...</p>
                        </div>
                    ) : sourceError ? (
                        <div className="watch-page__error-overlay">
                            <p>⚠️ {sourceError}</p>
                            <div style={{ fontSize: '0.9em', opacity: 0.8, marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <p>Try:</p>
                                <ul style={{ textAlign: 'left', marginLeft: '1.5rem' }}>
                                    <li>Switching to a different server</li>
                                    <li>Selecting a different episode</li>
                                    <li>Refreshing the page</li>
                                </ul>
                                {availableProviders.length > 1 && (
                                    <button
                                        onClick={() => {
                                            // Try next provider if available
                                            const currentIndex = availableProviders.findIndex(p => p.id === selectedProvider?.id);
                                            const nextIndex = (currentIndex + 1) % availableProviders.length;
                                            handleProviderChange(availableProviders[nextIndex]);
                                        }}
                                        style={{
                                            marginTop: '1rem',
                                            padding: '0.5rem 1rem',
                                            background: 'rgba(255, 255, 255, 0.1)',
                                            border: '1px solid rgba(255, 255, 255, 0.2)',
                                            borderRadius: '4px',
                                            color: 'white',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Try Next Server
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : videoUrl && videoSources ? (
                        <>
                            {resumeTime !== null && !shouldResume && (
                                <div className="watch-page__resume-prompt">
                                    <div className="watch-page__resume-content">
                                        <p>Resume from {formatTime(resumeTime)}?</p>
                                        <div className="watch-page__resume-buttons">
                                            <button 
                                                className="watch-page__resume-button watch-page__resume-button--yes"
                                                onClick={handleResumeClick}
                                            >
                                                Resume
                                            </button>
                                            <button 
                                                className="watch-page__resume-button watch-page__resume-button--no"
                                                onClick={() => {
                                                    setResumeTime(null);
                                                }}
                                            >
                                                Start from beginning
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <VideoPlayer 
                                key={`${currentAnime.id}-${currentEpisode.id}-${selectedProvider?.id}-${selectedQuality}`} // Stable key based on content, not URL
                                url={videoUrl} 
                                initialTime={shouldResume && resumeTime ? resumeTime : undefined}
                            />
                        </>
                    ) : (
                        <div className="watch-page__error-overlay">
                            <p>No video source available</p>
                            {videoSources && videoSources.sources.length === 0 && (
                                <p style={{ fontSize: '0.9em', opacity: 0.8, marginTop: '0.5rem' }}>
                                    No sources in response
                                </p>
                            )}
                            {!videoSources && !isLoadingSources && (
                                <p style={{ fontSize: '0.9em', opacity: 0.8, marginTop: '0.5rem' }}>
                                    Waiting for video sources to load...
                                </p>
                            )}
                        </div>
                    )}
                </div>
                
                <div className="watch-page__controls">
                    <ServerSwitcher
                        selectedProvider={selectedProvider}
                        availableProviders={availableProviders}
                        onProviderChange={handleProviderChange}
                        isLoading={isLoadingSources}
                    />
                    {videoSources && videoSources.sources.length > 1 && (
                        <QualitySelector
                            sources={videoSources.sources}
                            selectedQuality={selectedQuality}
                            onQualityChange={handleQualityChange}
                            isLoading={isLoadingSources}
                        />
                    )}
                </div>
            </div>
            <div className="watch-page__info">
                <h1 className="watch-page__title">{currentAnime.title}</h1>
                <h2 className="watch-page__episode-title">
                    Episode {currentEpisode.number}: {currentEpisode.title}
                </h2>
                {videoSources && videoSources.sources.length > 0 && (
                    <div className="watch-page__source-info">
                        <span>Source: {videoSources.provider?.name}</span>
                        {videoSources.sources.length > 1 && (
                            <span> • {videoSources.sources.length} quality options</span>
                        )}
                    </div>
                )}
                <div className="watch-page__episodes">
                    <h3>Episodes</h3>
                    <div className="watch-page__episode-list">
                        {episodes.map((episode) => (
                            <button 
                            key={episode.id}
                            className={`watch-page__episode-button ${
                                episode.id === currentEpisode.id ? 'watch-page__episode-button--active' : ''
                            }`}
                            onClick={() => {
                                setCurrentEpisodeLocal(episode);
                                setCurrentEpisode(episode.id);
                            }}
                            >
                                {episode.number}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
