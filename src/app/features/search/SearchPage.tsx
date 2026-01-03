import { useState, useEffect } from "react";
import { useStore } from "@/core/state/store";
import { AnimeService } from "@/core/api/services/AnimeService";
import AnimeCard from "@/app/components/anime/AnimeCard/AnimeCard";
import LoadingSpinner from "@/app/components/common/LoadingSpinner/LoadingSpinner";
import './SearchPage.css';

export default function SearchPage () {
    const {
        searchResults,
        searchQuery,
        loading,
        error,
        setSearchResults,
        setSearchQuery,
        setLoading,
        setError,
    } = useStore();

    const [localQuery, setLocalQuery] = useState('');

    const handleSearch = async () => {
        if (!localQuery.trim()) return;

        setSearchQuery(localQuery);
        setLoading('loading');
        try {
            const response = await AnimeService.search({ query: localQuery });
            // Ensure response.data is an array before setting
            setSearchResults(Array.isArray(response.data) ? response.data : []);
            setLoading('success');
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to search");
            setLoading('error');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="search-page">
            <h1 className="search-page__title">Search Anime</h1>
            <div className="search-page__search-bar">
                <input
                    type="text"
                    value={localQuery}
                    onChange={(e) => setLocalQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Search for anime..."
                    className="search-page__input"
                    />
                    <button onClick={handleSearch} className="search-page__button">
                        Search
                    </button>
            </div>
            {loading === 'loading' && (
                <div className="search-page__loading">
                    <LoadingSpinner size="large" />
                </div>
            )}

            {error && (
                <div className="search-page__error">Error: {error}</div>
            )}

            {loading === 'success' && (!Array.isArray(searchResults) || searchResults.length === 0) && (
                <div className="search-page__no-results">
                    No results found for "{searchQuery}"
                </div>
            )}

            {loading === 'success' && Array.isArray(searchResults) && searchResults.length > 0 && (
                <div className="search-page__results">
                    <h2 className="search-page__results-title">
                        Results for "{searchQuery}"
                    </h2>
                    <div className="search-page__anime-grid">
                        {searchResults.map((anime) => (
                            <AnimeCard key={anime.id} anime={anime} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}