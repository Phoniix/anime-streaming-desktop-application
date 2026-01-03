export type ApiResponse<T> = {
    data: T;
    message?: string;
    success: boolean;
};

export type ApiError = {
    message: string;
    code?: string;
    status?: number;
};

export type PaginationParams = {
    page?: number;
    pageSize?: number;
};

export type SearchParams = {
    query: string;
    genre?: string;
    year?: number;
    status?: 'ongoing' | 'completed' | 'upcoming';
    sortBy?: 'title' | 'year' | 'rating' | 'episodes';
    sortOrder?: 'asc' | 'desc';
};

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';