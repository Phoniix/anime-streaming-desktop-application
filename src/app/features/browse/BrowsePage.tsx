import { useEffect, useState } from 'react';
import { useStore } from '@/core/state/store';
import { AnimeService } from '@/core/api/services/AnimeService';
import AnimeCard from '@/app/components/anime/AnimeCard/AnimeCard';
import LoadingSpinner from '@/app/components/common/LoadingSpinner/LoadingSpinner';
import './BrowsePage.css';

export default function BrowsePage() {
  const { animeList, loading, error, setAnimeList, setLoading, setError } =
    useStore();

  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchAnime = async () => {
      setLoading('loading');
      try {
        const response = await AnimeService.getList({ page, pageSize: 20 });
        setAnimeList(response.data);
        setLoading('success');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load anime');
        setLoading('error');
      }
    };

    fetchAnime();
  }, [page, setAnimeList, setLoading, setError]);

  if (loading === 'loading') {
    return (
      <div className="browse-page">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="browse-page">
        <div className="browse-page__error">Error: {error}</div>
      </div>
    );
  }

  // Ensure animeList is an array before mapping
  const currentAnimeList = Array.isArray(animeList) ? animeList : [];

  return (
    <div className="browse-page">
        <h1 className="browse-page__title">Browse Anime</h1>
        <div className="browse-page__anime-grid">
            {currentAnimeList.length > 0 ? (
                currentAnimeList.map((anime) => (
                    <AnimeCard key={anime.id} anime={anime} />
                ))
            ) : (
                <div>No anime available</div>
            )}
        </div>
    </div>
  );
}
