import { type VideoSource } from '@/core/types';
import './QualitySelector.css';

interface QualitySelectorProps {
  sources: VideoSource[];
  selectedQuality: string;
  onQualityChange: (quality: string) => void;
  isLoading?: boolean;
}

export default function QualitySelector({
  sources,
  selectedQuality,
  onQualityChange,
  isLoading = false,
}: QualitySelectorProps) {
  if (sources.length <= 1) {
    return null; // Don't show selector if only one quality
  }

  // Sort qualities in descending order (1080p > 720p > 480p > auto)
  const sortedSources = [...sources].sort((a, b) => {
    const qualityA = a.quality.toLowerCase();
    const qualityB = b.quality.toLowerCase();
    
    // Auto is always last
    if (qualityA === 'auto') return 1;
    if (qualityB === 'auto') return -1;
    
    // Extract numeric quality values
    const numA = parseInt(qualityA.replace(/\D/g, '')) || 0;
    const numB = parseInt(qualityB.replace(/\D/g, '')) || 0;
    
    return numB - numA; // Descending order
  });

  return (
    <div className="quality-selector">
      <label className="quality-selector__label">Quality:</label>
      <select
        className="quality-selector__select"
        value={selectedQuality}
        onChange={(e) => onQualityChange(e.target.value)}
        disabled={isLoading}
      >
        {sortedSources.map((source) => (
          <option key={source.quality} value={source.quality}>
            {source.quality.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}

