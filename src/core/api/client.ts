import axios, { AxiosInstance, AxiosError } from 'axios';
import type { ApiError } from '../types/common.types';

// REST API Client (legacy - kept for potential future use)
// Note: AniList uses GraphQL (see graphqlClient.ts)
// Cinetaro uses direct URLs (see StreamingService.ts)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
client.interceptors.request.use(
  (config) => {
    // Add auth token or other headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
client.interceptors.response.use(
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

export default client;