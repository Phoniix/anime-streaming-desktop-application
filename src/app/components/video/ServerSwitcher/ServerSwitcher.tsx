import { getEnabledProviders, type ConsumetProvider } from '@/core/api/services/consumetProviders';
import './ServerSwitcher.css';

interface ServerSwitcherProps {
  selectedProvider: ConsumetProvider | null;
  availableProviders?: ConsumetProvider[];
  onProviderChange: (provider: ConsumetProvider) => void;
  isLoading?: boolean;
}

export default function ServerSwitcher({
  selectedProvider,
  availableProviders,
  onProviderChange,
  isLoading = false,
}: ServerSwitcherProps) {
  // Use provided list or fallback to all enabled providers
  const providers = availableProviders || getEnabledProviders();

  if (providers.length === 0) {
    return null;
  }

  return (
    <div className="server-switcher">
      <div className="server-switcher__label">Server:</div>
      <div className="server-switcher__buttons">
        {providers.map((provider) => {
          const isSelected = selectedProvider?.id === provider.id;
          const isDisabled = isLoading;

          return (
            <button
              key={provider.id}
              className={`server-switcher__button ${
                isSelected ? 'server-switcher__button--active' : ''
              } ${isDisabled ? 'server-switcher__button--loading' : ''}`}
              onClick={() => !isDisabled && onProviderChange(provider)}
              disabled={isDisabled}
              title={provider.description}
            >
              {provider.name}
              {isSelected && (
                <span className="server-switcher__check" aria-label="Selected">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

