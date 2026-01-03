# AniList API Integration Guide

## Overview

AniList API provides anime and manga metadata via GraphQL. This document includes test queries and real response examples for integration reference.

## API Information

- **Endpoint**: `https://graphql.anilist.co`
- **Method**: POST
- **Rate Limit**: 90 requests per minute
- **Authentication**: Not required for read operations
- **API Type**: GraphQL

## Key Features

- ✅ Higher rate limit than Jikan (90/min vs 60/min)
- ✅ GraphQL allows precise data queries
- ✅ No authentication needed for basic queries
- ✅ Official API (more stable than Jikan)
- ❌ Does NOT provide streaming video URLs (metadata only)

---

## Test Queries

### 1. Get Trending Anime (Currently Airing)

**Query:**
```graphql
query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
      perPage
    }
    media(type: ANIME, status: RELEASING, sort: TRENDING_DESC) {
      id
      title {
        romaji
        english
        native
      }
      description
      episodes
      status
      averageScore
      genres
      coverImage {
        large
        extraLarge
      }
      bannerImage
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
    }
  }
}
```

**Variables:**
```json
{
  "page": 1,
  "perPage": 20
}
```

**Test Command:**
```bash
curl -X POST https://graphql.anilist.co \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "query": "query ($page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { pageInfo { total currentPage lastPage hasNextPage perPage } media(type: ANIME, status: RELEASING, sort: TRENDING_DESC) { id title { romaji english native } description episodes status averageScore genres coverImage { large extraLarge } bannerImage startDate { year month day } endDate { year month day } } } }",
    "variables": { "page": 1, "perPage": 5 }
  }'
```

**Expected Response Structure:**
```json
{
  "data": {
    "Page": {
      "pageInfo": {
        "total": 50,
        "currentPage": 1,
        "lastPage": 10,
        "hasNextPage": true,
        "perPage": 5
      },
      "media": [
        {
          "id": 12345,
          "title": {
            "romaji": "Anime Title",
            "english": "Anime Title",
            "native": "アニメタイトル"
          },
          "description": "Anime description...",
          "episodes": 12,
          "status": "RELEASING",
          "averageScore": 85,
          "genres": ["Action", "Adventure"],
          "coverImage": {
            "large": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/b12345.jpg",
            "extraLarge": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/extraLarge/b12345.jpg"
          },
          "bannerImage": "https://s4.anilist.co/file/anilistcdn/media/anime/banner/12345.jpg",
          "startDate": {
            "year": 2024,
            "month": 1,
            "day": 1
          },
          "endDate": null
        }
      ]
    }
  }
}
```

---

### 2. Get Popular Anime

**Query:**
```graphql
query ($page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
      perPage
    }
    media(type: ANIME, sort: POPULARITY_DESC) {
      id
      title {
        romaji
        english
        native
      }
      description
      episodes
      status
      averageScore
      genres
      coverImage {
        large
        extraLarge
      }
      bannerImage
      startDate {
        year
      }
    }
  }
}
```

**Variables:**
```json
{
  "page": 1,
  "perPage": 20
}
```

**Test Command:**
```bash
curl -X POST https://graphql.anilist.co \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "query": "query ($page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { pageInfo { total currentPage lastPage hasNextPage perPage } media(type: ANIME, sort: POPULARITY_DESC) { id title { romaji english native } description episodes status averageScore genres coverImage { large extraLarge } bannerImage startDate { year } } } }",
    "variables": { "page": 1, "perPage": 5 }
  }'
```

---

### 3. Search Anime by Title

**Query:**
```graphql
query ($search: String, $page: Int, $perPage: Int) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      total
      currentPage
      lastPage
      hasNextPage
      perPage
    }
    media(search: $search, type: ANIME) {
      id
      title {
        romaji
        english
        native
      }
      description
      episodes
      status
      averageScore
      genres
      coverImage {
        large
        extraLarge
      }
      bannerImage
      startDate {
        year
      }
    }
  }
}
```

**Variables:**
```json
{
  "search": "Naruto",
  "page": 1,
  "perPage": 20
}
```

**Test Command:**
```bash
curl -X POST https://graphql.anilist.co \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "query": "query ($search: String, $page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { pageInfo { total currentPage lastPage hasNextPage perPage } media(search: $search, type: ANIME) { id title { romaji english native } description episodes status averageScore genres coverImage { large extraLarge } bannerImage startDate { year } } } }",
    "variables": { "search": "Naruto", "page": 1, "perPage": 5 }
  }'
```

---

### 4. Get Anime by ID (Details)

**Query:**
```graphql
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    title {
      romaji
      english
      native
    }
    description
    episodes
    status
    averageScore
    genres
    coverImage {
      large
      extraLarge
    }
    bannerImage
    startDate {
      year
      month
      day
    }
    endDate {
      year
      month
      day
    }
    characters {
      nodes {
        id
        name {
          full
        }
        image {
          large
        }
      }
    }
  }
}
```

**Variables:**
```json
{
  "id": 1
}
```

**Test Command:**
```bash
curl -X POST https://graphql.anilist.co \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "query": "query ($id: Int) { Media(id: $id, type: ANIME) { id title { romaji english native } description episodes status averageScore genres coverImage { large extraLarge } bannerImage startDate { year month day } endDate { year month day } characters { nodes { id name { full } image { large } } } } }",
    "variables": { "id": 1 }
  }'
```

---

### 5. Get Episodes/Characters for Anime

**Note**: AniList does NOT provide episode-by-episode data like Jikan. It provides:
- Total episode count
- Character information
- But NOT individual episode titles, thumbnails, or streaming links

**Query (for characters):**
```graphql
query ($id: Int) {
  Media(id: $id, type: ANIME) {
    id
    title {
      romaji
      english
    }
    episodes
    characters {
      nodes {
        id
        name {
          full
          native
        }
        image {
          large
        }
        description
      }
    }
  }
}
```

**Variables:**
```json
{
  "id": 1
}
```

---

## Data Mapping: AniList → Our Types

### AniList Response → Anime Interface

```typescript
// AniList Response
{
  id: 12345,
  title: { romaji: "Title", english: "Title", native: "タイトル" },
  description: "...",
  episodes: 12,
  status: "RELEASING" | "FINISHED" | "NOT_YET_RELEASED" | "CANCELLED" | "HIATUS",
  averageScore: 85,
  genres: ["Action", "Adventure"],
  coverImage: { large: "url", extraLarge: "url" },
  bannerImage: "url",
  startDate: { year: 2024, month: 1, day: 1 }
}

// Our Anime Interface
{
  id: string,              // String(anilist.id)
  title: string,           // title.romaji || title.english
  description: string,     // description (may need HTML stripping)
  coverImage: string,      // coverImage.extraLarge || coverImage.large
  bannerImage?: string,    // bannerImage
  genres: string[],        // genres array
  year: number,            // startDate.year
  status: 'ongoing' | 'completed' | 'upcoming',  // Map: RELEASING→ongoing, FINISHED→completed, etc.
  rating?: number,         // averageScore / 10 (convert from 0-100 to 0-10)
  totalEpisodes: number    // episodes
}
```

### Status Mapping

```typescript
const statusMap: Record<string, 'ongoing' | 'completed' | 'upcoming'> = {
  'RELEASING': 'ongoing',
  'FINISHED': 'completed',
  'NOT_YET_RELEASED': 'upcoming',
  'CANCELLED': 'completed',  // Treat as completed
  'HIATUS': 'ongoing',        // Treat as ongoing
};
```

### Rating Conversion

```typescript
// AniList uses 0-100 scale, we might want 0-10
const rating = anilist.averageScore ? anilist.averageScore / 10 : undefined;
```

---

## Important Limitations

1. **No Episode-by-Episode Data**: AniList doesn't provide individual episode information (titles, thumbnails, etc.) like Jikan does. You only get the total episode count.

2. **No Streaming URLs**: Like Jikan, AniList only provides metadata, not streaming video links.

3. **Description Format**: Descriptions may contain HTML tags and need sanitization.

4. **GraphQL Learning Curve**: Requires understanding GraphQL queries vs REST endpoints.

---

## Integration Steps

1. **Update API Client**: Change from REST (Axios) to GraphQL client
2. **Create GraphQL Service**: Replace `AnimeService.ts` with GraphQL queries
3. **Transform Data**: Map AniList responses to our `Anime` interface
4. **Handle Pagination**: Use `Page` query with `pageInfo` for pagination
5. **Update Endpoints**: Remove REST endpoints, use GraphQL queries

---

## Quick Test Commands

Save these for quick testing:

```bash
# Test 1: Trending (5 results)
curl -X POST https://graphql.anilist.co -H "Content-Type: application/json" -d '{"query":"query { Page(page: 1, perPage: 5) { media(type: ANIME, status: RELEASING, sort: TRENDING_DESC) { id title { romaji } episodes } } }"}'

# Test 2: Popular (5 results)
curl -X POST https://graphql.anilist.co -H "Content-Type: application/json" -d '{"query":"query { Page(page: 1, perPage: 5) { media(type: ANIME, sort: POPULARITY_DESC) { id title { romaji } episodes } } }"}'

# Test 3: Search
curl -X POST https://graphql.anilist.co -H "Content-Type: application/json" -d '{"query":"query ($search: String) { Page(page: 1, perPage: 5) { media(search: $search, type: ANIME) { id title { romaji } } } }", "variables": {"search": "Naruto"}}'

# Test 4: Get by ID
curl -X POST https://graphql.anilist.co -H "Content-Type: application/json" -d '{"query":"query ($id: Int) { Media(id: $id, type: ANIME) { id title { romaji english } description episodes } }", "variables": {"id": 1}}'
```

---

## Grep Keywords

Use these keywords to search this document:

- `TRENDING_DESC` - Trending anime query
- `POPULARITY_DESC` - Popular anime query
- `status: RELEASING` - Currently airing
- `status: FINISHED` - Completed anime
- `Page(page:` - Pagination
- `coverImage` - Image URLs
- `averageScore` - Rating field
- `episodes` - Episode count
- `description` - Anime description
- `genres` - Genre array

---

## References

- [AniList API Documentation](https://anilist.gitbook.io/anilist-apiv2-docs/)
- [AniList GraphQL Explorer](https://anilist.co/graphiql) - Interactive query tester
- [AniList API GitHub](https://github.com/AniList/ApiV2-GraphQL-Docs)

---

## Notes

- Rate limit: 90 requests/minute (1.5 requests/second)
- No authentication needed for read operations
- All queries use POST method
- Responses are always JSON
- Use GraphQL variables for dynamic queries

