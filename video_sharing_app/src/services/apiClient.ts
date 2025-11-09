/**
 * API Client
 * HTTP client để call API với authentication
 */

import { API_CONFIG } from '@/src/config/api';

interface RequestOptions extends RequestInit {
    params?: Record<string, string | number>;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

class ApiClient {
    private baseURL: string;
    private token: string | null = null;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    setToken(token: string) {
        this.token = token;
    }

    clearToken() {
        this.token = null;
    }

    private getHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    private buildUrl(
        endpoint: string,
        params?: Record<string, string | number>,
    ): string {
        const url = new URL(`${this.baseURL}${endpoint}`);

        if (params) {
            Object.keys(params).forEach((key) => {
                url.searchParams.append(key, String(params[key]));
            });
        }

        return url.toString();
    }

    async request<T>(
        endpoint: string,
        options: RequestOptions = {},
    ): Promise<ApiResponse<T>> {
        const { params, ...fetchOptions } = options;

        try {
            const url = this.buildUrl(endpoint, params);
            const response = await fetch(url, {
                ...fetchOptions,
                headers: {
                    ...this.getHeaders(),
                    ...fetchOptions.headers,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.message || 'Something went wrong',
                };
            }

            return {
                success: true,
                data: data.data || data,
                message: data.message,
            };
        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Network error',
            };
        }
    }

    async get<T>(endpoint: string, params?: Record<string, string | number>) {
        return this.request<T>(endpoint, {
            method: 'GET',
            params,
        });
    }

    async post<T>(endpoint: string, body?: any) {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(body),
        });
    }

    async put<T>(endpoint: string, body?: any) {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body),
        });
    }

    async patch<T>(endpoint: string, body?: any) {
        return this.request<T>(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(body),
        });
    }

    async delete<T>(endpoint: string) {
        return this.request<T>(endpoint, {
            method: 'DELETE',
        });
    }

    // Upload file với FormData
    async upload<T>(
        endpoint: string,
        formData: FormData,
    ): Promise<ApiResponse<T>> {
        try {
            const url = `${this.baseURL}${endpoint}`;
            const headers: HeadersInit = {};

            if (this.token) {
                headers['Authorization'] = `Bearer ${this.token}`;
            }

            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    error: data.message || 'Upload failed',
                };
            }

            return {
                success: true,
                data: data.data || data,
                message: data.message,
            };
        } catch (error) {
            console.error('Upload Error:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Upload error',
            };
        }
    }
}

// Export singleton instance
export const apiClient = new ApiClient(API_CONFIG.BASE_URL);
