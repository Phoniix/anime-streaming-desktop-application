// GraphQL Client for AniList API
import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiError } from '../types/common.types';

const ANILIST_API_URL = 'https://graphql.anilist.co';

interface GraphQLResponse<T> {
  data: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
  }>;
}

interface GraphQLRequest {
  query: string;
  variables?: Record<string, any>;
}

class GraphQLClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: ANILIST_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const apiError: ApiError = {
          message: error.message || 'An error occurred',
          code: error.code,
          status: error.response?.status,
        };
        return Promise.reject(apiError);
      }
    );
  }

  async query<T>(query: string, variables?: Record<string, any>): Promise<T> {
    try {
      const request: GraphQLRequest = { query, variables };
      const response = await this.client.post<GraphQLResponse<T>>('', request);

      if (response.data.errors && response.data.errors.length > 0) {
        const errorMessages = response.data.errors.map(e => e.message).join(', ');
        throw new Error(`GraphQL errors: ${errorMessages}`);
      }

      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`GraphQL request failed: ${error.message}`);
      }
      throw error;
    }
  }
}

// Export singleton instance
export const graphqlClient = new GraphQLClient();
export default graphqlClient;

