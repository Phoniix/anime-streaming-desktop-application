import { useNavigate } from "react-router-dom";
import type { Anime } from "@/core/types";
import './AnimeCard.css';

interface AnimeCardProps {
    anime: Anime;
}

export default function AnimeCard({ anime }: AnimeCardProps) {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/watch/${anime.id}`);
    };

    return (
        <div className="anime-card" onClick={handleClick}>
            <div className="anime-card__image-container">
                <img
                    src={anime.coverImage}
                    alt={anime.title} 
                    className="anime-card__image"
                    loading="lazy"
                />
                {anime.status && (
                    <span className={`anime-card__status anime-card__status--${anime.status}`}>
                        {anime.status}
                    </span>
                )}
            </div>
             <div className="anime-card__content">
                <h3 className="anime-card__title">{anime.title}</h3>
                {anime.rating && (
                    <div className="anime-card__rating">
                        ⭐ {anime.rating.toFixed(1)}
                    </div>
                )}
                {anime.genres.length > 0 && (
                    <div className="anime-card__genres">
                        {anime.genres.slice(0, 2).map((genre) => (
                            <span key={genre} className="anime-card__genre">
                                {genre}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}