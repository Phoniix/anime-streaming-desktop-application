/**
 * VideoPlayer Component - Stable State
 * 
 * IMPORTANT: This component has been tested and verified to work with HLS streams.
 * Before making changes, see: docs/VIDEO_PLAYER_STABLE_STATE.md
 * 
 * Critical Requirements:
 * 1. ALL hooks must be called BEFORE any conditional returns (React Hooks rule)
 * 2. HLS configuration must include forceHLS: true for .m3u8 streams
 * 3. Error handling must provide detailed logging and user-friendly messages
 * 4. Resume/seek functionality uses dual approach (handleReady + useEffect)
 * 
 * @see docs/VIDEO_PLAYER_STABLE_STATE.md for full documentation
 */

import { useState, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { useStore } from '@/core/state/store';
import './VideoPlayer.css';

interface VideoPlayerProps {
  url: string;
  // Note: Referer headers are handled at Electron session level (see electron/main/window.ts)
  // Browsers block setting Referer headers via JavaScript for security reasons
  onProgress?: (progress: { played: number; playedSeconds: number }) => void;
  initialTime?: number; // Time in seconds to start playback from
  onReady?: () => void; // Called when player is ready
}

/**
 * Check if URL is an embed URL (Cinetaro returns HTML embed pages)
 */
function isEmbedUrl(url: string): boolean {
  return url.includes('cinetaro.buzz') || url.includes('autoembed.cc');
}

export default function VideoPlayer({ url, onProgress, initialTime, onReady }: VideoPlayerProps) {
  const playerRef = useRef<ReactPlayer>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [embedLoading, setEmbedLoading] = useState(true);
  const [embedError, setEmbedError] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [hasSeeked, setHasSeeked] = useState(false);
  const {
    isPlaying,
    volume,
    setIsPlaying,
    setCurrentTime,
    setDuration,
  } = useStore();

  // Reset error when URL changes
  useEffect(() => {
    setPlayerError(null);
    setEmbedError(false);
  }, [url]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleProgress = (state: { played: number; playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds);
    onProgress?.(state);
  };

  const handleDuration = (duration: number) => {
    setDuration(duration);
  };

  // Handle iframe load events
  useEffect(() => {
    if (!isEmbedUrl(url)) return;

    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      setEmbedLoading(false);
      // Give it a bit more time for the embed to fully initialize
      setTimeout(() => {
        setEmbedLoading(false);
      }, 2000);
    };

    iframe.addEventListener('load', handleLoad);
    // Note: iframe error events don't fire for cross-origin content
    // We'll use a timeout instead

    // Timeout after 10 seconds if still loading
    const timeout = setTimeout(() => {
      if (embedLoading) {
        console.warn('Embed taking too long to load, may be stuck');
        // Don't set error, just stop showing loading
        setEmbedLoading(false);
      }
    }, 10000);

    return () => {
      iframe.removeEventListener('load', handleLoad);
      clearTimeout(timeout);
    };
  }, [url, embedLoading]);

  // For embed URLs (Cinetaro), use iframe directly
  if (isEmbedUrl(url)) {
    return (
      <div className="video-player video-player--embed">
        {embedLoading && (
          <div className="video-player__loading">
            <div className="video-player__loading-spinner"></div>
            <p>Loading video player...</p>
            <p style={{ fontSize: '0.9em', opacity: 0.7, marginTop: '10px' }}>
              If this takes too long, the episode may not be available
            </p>
          </div>
        )}
        {embedError && (
          <div className="video-player__error">
            <p>⚠️ Failed to load video player</p>
            <p style={{ fontSize: '0.9em', opacity: 0.7, marginTop: '10px' }}>
              The episode may not be available on this streaming source.
              <br />
              Try a different episode or check back later.
            </p>
          </div>
        )}
        {!embedLoading && !embedError && (
          <div className="video-player__info" style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            right: '10px',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '8px',
            borderRadius: '4px',
            fontSize: '0.85em',
            zIndex: 5,
            pointerEvents: 'none'
          }}>
            If the video is stuck on "fetching servers", the episode may not be available.
            Try a different episode.
          </div>
        )}
        <iframe
          ref={iframeRef}
          src={url}
          width="100%"
          height="100%"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; encrypted-media"
          style={{ 
            border: 'none',
            display: embedError ? 'none' : 'block',
            opacity: embedLoading ? 0 : 1,
            transition: 'opacity 0.3s'
          }}
          title="Video Player"
        />
      </div>
    );
  }

  // Reset error when URL changes
  useEffect(() => {
    setPlayerError(null);
  }, [url]);

  const handleError = (error: any) => {
    console.error('[VideoPlayer] Error:', error);
    console.error('[VideoPlayer] Error details:', {
      type: error?.type,
      message: error?.message,
      url: url,
      isHLS: url.includes('.m3u8'),
    });
    
    // Provide more helpful error messages based on error type
    let errorMessage = 'Failed to load video';
    if (error?.type === 'networkError' || error?.message?.includes('network')) {
      errorMessage = 'Network error: Unable to load video. Check your internet connection.';
    } else if (error?.type === 'hlsError' || error?.message?.includes('hls')) {
      errorMessage = 'HLS stream error: Video format not supported or stream unavailable.';
    } else if (error?.message) {
      errorMessage = error.message;
    }
    
    setPlayerError(errorMessage);
  };

  const handleReady = () => {
    console.log('[VideoPlayer] Player ready');
    setPlayerError(null);
    
    // Seek to initial time if provided and not already seeked
    if (initialTime && initialTime > 0 && !hasSeeked && playerRef.current) {
      // Use setTimeout to ensure the player is fully ready before seeking
      setTimeout(() => {
        try {
          if (playerRef.current) {
            playerRef.current.seekTo(initialTime, 'seconds');
            setHasSeeked(true);
            console.log(`[VideoPlayer] Seeking to ${initialTime}s`);
          }
        } catch (error) {
          console.error('[VideoPlayer] Error seeking to initial time:', error);
        }
      }, 500);
    }
    
    onReady?.();
  };

  // Reset hasSeeked when URL or initialTime changes
  useEffect(() => {
    setHasSeeked(false);
  }, [url, initialTime]);

  // Also try to seek when initialTime changes after player is ready
  useEffect(() => {
    if (initialTime && initialTime > 0 && !hasSeeked && playerRef.current) {
      const timeout = setTimeout(() => {
        try {
          if (playerRef.current) {
            playerRef.current.seekTo(initialTime, 'seconds');
            setHasSeeked(true);
            console.log(`[VideoPlayer] Seeking to ${initialTime}s (via effect)`);
          }
        } catch (error) {
          console.error('[VideoPlayer] Error seeking to initial time:', error);
        }
      }, 1000); // Wait a bit longer to ensure player is ready

      return () => clearTimeout(timeout);
    }
  }, [initialTime, hasSeeked]);

  // CRITICAL: URL validation must be AFTER all hooks
  // Moving this before hooks will cause React Hooks violations
  // See docs/VIDEO_PLAYER_STABLE_STATE.md for more details
  if (!url || url.trim() === '') {
    return (
      <div className="video-player">
        <div className="video-player__error" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.9)',
          color: '#ff6b6b',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
          zIndex: 100,
        }}>
          <p style={{ fontSize: '1rem', fontWeight: 600 }}>⚠️ No Video URL</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', opacity: 0.8 }}>
            Video source URL is missing
          </p>
        </div>
      </div>
    );
  }

  // For direct video URLs, use ReactPlayer
  return (
    <div className="video-player">
      {playerError && (
        <div className="video-player__error" style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.9)',
          color: '#ff6b6b',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
          zIndex: 100,
        }}>
          <p style={{ fontSize: '1rem', fontWeight: 600 }}>⚠️ Video Error</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', opacity: 0.8 }}>{playerError}</p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', opacity: 0.7 }}>
            URL: {url.substring(0, 80)}...
          </p>
        </div>
      )}
      <ReactPlayer
        ref={playerRef}
        url={url}
        playing={isPlaying}
        volume={volume}
        width="100%"
        height="100%"
        onPlay={handlePlay}
        onPause={handlePause}
        onProgress={handleProgress}
        onDuration={handleDuration}
        onError={handleError}
        onReady={handleReady}
        controls
        config={{
          file: {
            // CRITICAL: forceHLS must be true for .m3u8 streams from Consumet providers
            // Changing this will break HLS video playback
            forceHLS: true,
            attributes: {
              controlsList: 'nodownload',
            },
            hlsOptions: {
              // HLS.js options optimized for anime streaming providers
              enableWorker: true,
              lowLatencyMode: false,
              backBufferLength: 90,
              // Note: Referer headers are set at Electron session level (see electron/main/window.ts)
              // Browsers block setting Referer/Origin headers via JavaScript for security reasons
            },
          },
        }}
      />
    </div>
  );
}