import { useEffect } from 'react';
import { useStore } from '@/core/state/store';
import { AnimeService } from '@/core/api/services/AnimeService';
import AnimeCard from '@/app/components/anime/AnimeCard/AnimeCard';
import LoadingSpinner from '@/app/components/common/LoadingSpinner/LoadingSpinner';
import './HomePage.css';

export default function HomePage() {
  const {
    trendingAnime,
    popularAnime,
    loading,
    error,
    setTrendingAnime,
    setPopularAnime,
    setLoading,
    setError,
  } = useStore();

  useEffect(() => {
    const fetchData = async () => {
      setLoading('loading');
      try {
        const [trending, popular] = await Promise.all([
          AnimeService.getTrending(),
          AnimeService.getPopular({ page: 1, pageSize: 20 }),
        ]);
        setTrendingAnime(trending);
        setPopularAnime(popular.data);
        setLoading('success');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load anime');
        setLoading('error');
      }
    };

    fetchData();
  }, [setTrendingAnime, setPopularAnime, setLoading, setError]);

  if (loading === 'loading') {
    return (
        <div className="home-page">
            <LoadingSpinner size='large' />
        </div>
    );
  }

  if (error) {
    return (
        <div className="home-page">
            <div className="home-page__error">Error: {error}</div>
        </div>
    );
  }

  // Ensure arrays exist and are actually arrays
  const trending = Array.isArray(trendingAnime) ? trendingAnime : [];
  const popular = Array.isArray(popularAnime) ? popularAnime : [];

  return (
    <div className="home-page">
        <section className="home-page__section">
            <h2 className="home-page__section-title">Trending Now</h2>
            <div className="home-page__anime-grid">
                {trending.length > 0 ? (
                    trending.map((anime) => (
                        <AnimeCard key={anime.id} anime={anime} />
                    ))
                ) : (
                    <div>No trending anime available</div>
                )}
            </div>
        </section>

        <section className="home-page__section">
            <h2 className="home-page__section-title">Popular</h2>
            <div className="home-page__anime-grid">
                {popular.length > 0 ? (
                    popular.map((anime) => (
                        <AnimeCard key={anime.id} anime={anime} />
                    ))
                ) : (
                    <div>No popular anime available</div>
                )}
            </div>
        </section>
    </div>
  );
}
