# PROJECT STRUCTURE - Anime Streaming Desktop App

This file documents the complete project structure for AI models and developers.

## Root Directory Structure

```
anime-streaming-desktop-app/
├── .github/workflows/          # CI/CD pipelines
├── .vscode/                    # VS Code workspace settings
├── docs/                       # Documentation files
├── electron/                   # Electron main process code
│   ├── main/                   # Main process entry point
│   ├── preload/                # Preload scripts for security
│   └── resources/              # App resources (icons, etc.)
├── src/                        # Source code root
│   ├── app/                    # Application UI layer
│   ├── core/                   # Core business logic
│   ├── styles/                 # Global styles and themes
│   └── main.tsx                # React entry point
├── tests/                      # Test files
│   ├── integration/            # Integration tests
│   │   └── api/                # API integration tests
│   ├── e2e/                    # End-to-end tests
│   ├── mocks/                  # Test mocks
│   └── setup/                  # Test setup files
├── public/                     # Static assets
└── [config files]              # package.json, tsconfig.json, etc.
```

## Detailed Directory Explanations

### `/src/app/` - Application UI Layer
**Purpose**: Contains all React components and UI-related code.

- `components/` - Reusable React components
  - `common/` - Generic UI components (Button, Card, LoadingSpinner)
  - `video/` - Video player components (VideoPlayer, QualitySelector)
  - `anime/` - Anime-specific components (AnimeCard, EpisodeList, SearchBar)
- `features/` - Feature-based modules (home, browse, watch, search, library)
  - Each feature contains: Page component, hooks, and feature-specific components
- `layouts/` - Layout wrapper components (MainLayout, PlayerLayout)
- `routes/` - React Router configuration

### `/src/core/` - Core Business Logic
**Purpose**: Contains business logic, API clients, state management, and utilities.

- `api/` - API communication layer
  - `client.ts` - HTTP client configuration (Axios)
  - `endpoints.ts` - API endpoint definitions
  - `services/` - Service classes (AnimeService, EpisodeService, VideoService)
  - `types/` - API response type definitions
- `cache/` - Caching layer
  - `CacheManager.ts` - Cache management interface
  - `strategies/` - Cache implementations (MemoryCache, DiskCache)
- `storage/` - Local storage abstraction
  - `StorageManager.ts` - Storage interface
  - `IndexedDBAdapter.ts` - IndexedDB implementation
  - `LocalStorageAdapter.ts` - LocalStorage implementation
- `state/` - State management (Zustand)
  - `store.ts` - Store configuration
  - `slices/` - State slices (animeSlice, playerSlice, userSlice)
- `utils/` - Utility functions
  - `formatters.ts` - Data formatting functions
  - `validators.ts` - Validation functions
  - `constants.ts` - Application constants
- `types/` - TypeScript type definitions

### `/electron/` - Electron Desktop Framework
**Purpose**: Electron main process and desktop-specific code.

- `main/` - Main process code
  - `main.ts` - Electron entry point
  - `window.ts` - Window management
  - `menu.ts` - Application menu
  - `updater.ts` - Auto-update logic
- `preload/` - Preload scripts for secure IPC
- `resources/` - App resources (icons, assets)

### `/tests/` - Test Files
**Purpose**: All test files for the application.

- `integration/` - Integration tests
  - `api/` - API integration tests (Cinetaro, AniList, etc.)
- `e2e/` - End-to-end tests
- `mocks/` - Test mocks and fixtures
- `setup/` - Test setup and configuration

### `/docs/` - Documentation
**Purpose**: Project documentation for developers and AI models.

- `DEVELOPMENT_PHASES.md` - Development roadmap and phase breakdown
- `ARCHITECTURE.md` - System architecture details
- `API.md` - API documentation
- `ANILIST_API.md` - AniList API integration guide
- `CINETARO_API_TEST_RESULTS.md` - Cinetaro API test results
- `STREAMING_API_RESEARCH.md` - Streaming API research
- `CONTRIBUTING.md` - Development guidelines

## File Naming Conventions

- Components: `PascalCase.tsx` (e.g., `VideoPlayer.tsx`)
- Utilities: `camelCase.ts` (e.g., `formatters.ts`)
- Types: `camelCase.types.ts` (e.g., `anime.types.ts`)
- Tests: `ComponentName.test.tsx` or `utility.test.ts`
- Config: `kebab-case` (e.g., `tsconfig.json`, `vite.config.ts`)

## Import Path Aliases

- `@/` → `src/`
- `@app/` → `src/app/`
- `@core/` → `src/core/`
- `@components/` → `src/app/components/`

## Key Entry Points

- **Electron Main**: `electron/main/main.ts`
- **React App**: `src/main.tsx`
- **Root Component**: `src/app/App.tsx`
- **Router**: `src/app/routes/AppRouter.tsx`

## Technology Stack

- **Desktop**: Electron
- **UI**: React 18 + TypeScript
- **Build**: Vite
- **State**: Zustand
- **Routing**: React Router v6
- **HTTP**: Axios
- **Storage**: IndexedDB (via idb library)
- **Video**: react-player

## Search Keywords for AI Models

When searching for:
- **Components**: Look in `src/app/components/`
- **API calls**: Look in `src/core/api/services/`
- **State management**: Look in `src/core/state/`
- **Types**: Look in `src/core/types/` or `src/core/api/types/`
- **Utilities**: Look in `src/core/utils/`
- **Electron code**: Look in `electron/`
- **Video player**: Look in `src/app/components/video/`
- **Anime data**: Look in `src/core/api/services/AnimeService.ts`
- **Caching**: Look in `src/core/cache/`
- **Storage**: Look in `src/core/storage/`
- **API tests**: Look in `tests/integration/api/`

