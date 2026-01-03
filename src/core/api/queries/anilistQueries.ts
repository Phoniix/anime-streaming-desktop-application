// AniList GraphQL Queries

export const ANILIST_QUERIES = {
  // Get trending anime (currently airing)
  GET_TRENDING: `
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
  `,

  // Get popular anime
  GET_POPULAR: `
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
  `,

  // Search anime
  SEARCH: `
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
  `,

  // Get anime by ID
  GET_BY_ID: `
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
      }
    }
  `,

  // Get top anime list
  GET_LIST: `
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
  `,
} as const;

