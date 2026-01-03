# Anime Streaming Providers - Testing List

This document contains a comprehensive list of 20 anime streaming providers that can be tested for the anime streaming desktop app.

## Provider Categories

### 1. Consumet API Providers (Self-Hosted via Consumet API)

These providers are accessed through the Consumet API running on localhost:3001. They can be enabled/disabled in `src/core/api/services/consumetProviders.ts`.

#### Currently Implemented (6 providers)
1. **HiAnime** (`hianime`) - ✅ Working - Fastest response times
2. **AnimeUnity** (`animeunity`) - ✅ Working - Most reliable (100% success rate)
3. **AnimePahe** (`animepahe`) - ⚠️ Partially Working - Search/info works, watch endpoint fails
4. **AnimeKai** (`animekai`) - ❌ Not Working - Info endpoint returns 404
5. **AnimeSaturn** (`animesaturn`) - ❌ Not Working - Info endpoint returns 404
6. **KickAssAnime** (`kickassanime`) - ❌ Not Working - Info endpoint returns 404

#### Additional Consumet Providers (To Test - 14 providers)

These providers may be available in the Consumet API but need to be tested:

7. **GogoAnime** (`gogoanime`) - Popular anime streaming site
8. **Zoro9** (`zoro9`) - Alternative anime streaming platform
9. **AniWatch** (`aniwatch`) - Modern anime streaming site
10. **Marin** (`marin`) - Anime streaming provider
11. **9Anime** (`9anime`) - Popular free anime streaming
12. **AnimeFox** (`animefox`) - Anime streaming site
13. **AnimeIndo** (`animeindo`) - Indonesian anime streaming
14. **AnimeOnsen** (`animeonsen`) - Anime streaming platform
15. **AnimeSuge** (`animesuge`) - Free anime streaming
16. **AnimeXin** (`animexin`) - Anime streaming provider
17. **Crunchyroll** (`crunchyroll`) - Official Crunchyroll (may require authentication)
18. **Bilibili** (`bilibili`) - Chinese video platform with anime
19. **AnimeDao** (`animedao`) - Free anime streaming
20. **AnimeKisa** (`animekisa`) - Alternative anime streaming

**Note**: Not all of these may be available in your Consumet API version. Check the Consumet API documentation or test each one individually.

### 2. Self-Hosted Solutions (Run as Child Processes)

These are standalone applications that can be run as child processes from your Electron app:

#### Recommended Self-Hosted Solutions

1. **Seanime** - Open-source media server for anime and manga
   - GitHub: https://github.com/SeanimeApp/seanime
   - Can run as child process: `npm start` or `docker run`
   - Features: Library management, streaming, AniList integration

2. **Aiko - Anime Companion** - Desktop app with self-hosted API
   - GitHub: https://github.com/nebuladev/aiko
   - Can run as child process: Node.js application
   - Features: AniList/MyAnimeList integration, streaming API

3. **Anipy-Server** - Python-based anime scraper and streaming server
   - PyPI: https://pypi.org/project/anipy-server/
   - Can run as child process: `python -m anipy_server`
   - Features: Ad-free streaming, powered by AnimePahe

4. **Kyoo** - Media browser for anime streaming
   - GitHub: https://github.com/KyooApp/Kyoo
   - Can run as child process: Docker or native
   - Features: Dynamic transcoding, metadata retrieval

5. **Jellyfin** - Media server with anime support
   - GitHub: https://github.com/jellyfin/jellyfin
   - Can run as child process: Docker or native
   - Features: Full media server, transcoding, plugins

6. **Plex** - Media server platform
   - Website: https://www.plex.tv/
   - Can run as child process: Native application
   - Features: Media organization, streaming, plugins

7. **Shoko** - Anime collection management
   - Website: https://shokoanime.com/
   - Can run as child process: Native application
   - Features: Collection management, metadata

8. **Miru** - Anime and manga tracker
   - Can run as child process: Various implementations available
   - Features: Torrent streaming, AniList integration

## Testing Strategy

### Phase 1: Test Existing Consumet Providers
1. Test all 6 currently implemented providers
2. Document which endpoints work (search, info, watch)
3. Measure response times and success rates

### Phase 2: Test Additional Consumet Providers
1. Add new providers to `consumetProviders.ts` (disabled by default)
2. Test each provider individually
3. Enable only working providers

### Phase 3: Integrate Self-Hosted Solutions
1. Set up each self-hosted solution
2. Create child process managers for each
3. Integrate API endpoints into the app
4. Test streaming functionality

## Implementation Notes

### Consumet Providers
- All providers use the same Consumet API base URL: `http://localhost:3001`
- Route format: `/anime/{provider-route}/{query}`
- Info format varies: `path` or `query` parameter
- Watch endpoint: `/anime/{provider-route}/watch/{episodeId}`

### Self-Hosted Solutions
- Each solution requires its own setup and configuration
- Some may require Docker
- API endpoints will vary by solution
- Need to create adapter services for each

## Priority Recommendations

Based on current test results:

**High Priority (Working):**
1. HiAnime - Fastest, use as primary
2. AnimeUnity - Most reliable, use as fallback

**Medium Priority (To Test):**
3. GogoAnime - Very popular, likely to work
4. Zoro9 - Alternative option
5. AniWatch - Modern platform

**Low Priority (Self-Hosted):**
6. Seanime - Full-featured, requires setup
7. Aiko - Good AniList integration
8. Anipy-Server - Python-based, lightweight

## Next Steps

1. ✅ Document current provider status
2. ⏳ Test additional Consumet providers
3. ⏳ Set up self-hosted solutions
4. ⏳ Create provider testing script
5. ⏳ Implement provider selection UI



