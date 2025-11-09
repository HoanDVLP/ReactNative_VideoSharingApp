/**
 * Custom Hook for searching videos
 */

import { useState, useCallback } from 'react';
import { videoService } from '@/src/services/videoService';
import type { Video } from '@/src/types';

interface UseSearchVideosResult {
    videos: Video[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    search: (query: string) => Promise<void>;
    loadMore: () => Promise<void>;
    clear: () => void;
}

export function useSearchVideos(limit = 20): UseSearchVideosResult {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [currentQuery, setCurrentQuery] = useState('');

    const search = useCallback(
        async (query: string) => {
            if (!query.trim()) {
                setVideos([]);
                setHasMore(false);
                setError(null);
                return;
            }

            setLoading(true);
            setCurrentQuery(query);
            setPage(1);

            try {
                const response = await videoService.searchVideos(
                    query,
                    1,
                    limit,
                );

                if (response.success && response.data) {
                    setVideos(response.data.videos);
                    const totalPages = Math.ceil(response.data.total / limit);
                    setHasMore(1 < totalPages);
                    setError(null);
                } else {
                    setError(response.error || 'Failed to search videos');
                    setVideos([]);
                }
            } catch (err) {
                console.error('Error searching videos:', err);
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to search videos',
                );
                setVideos([]);
            } finally {
                setLoading(false);
            }
        },
        [limit],
    );

    const loadMore = useCallback(async () => {
        if (loading || !hasMore || !currentQuery) return;

        setLoading(true);
        const nextPage = page + 1;

        try {
            const response = await videoService.searchVideos(
                currentQuery,
                nextPage,
                limit,
            );

            if (response.success && response.data) {
                setVideos((prev) => [...prev, ...response.data!.videos]);
                const totalPages = Math.ceil(response.data.total / limit);
                setHasMore(nextPage < totalPages);
                setPage(nextPage);
                setError(null);
            }
        } catch (err) {
            console.error('Error loading more videos:', err);
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to load more videos',
            );
        } finally {
            setLoading(false);
        }
    }, [loading, hasMore, currentQuery, page, limit]);

    const clear = useCallback(() => {
        setVideos([]);
        setError(null);
        setPage(1);
        setHasMore(false);
        setCurrentQuery('');
    }, []);

    return {
        videos,
        loading,
        error,
        hasMore,
        search,
        loadMore,
        clear,
    };
}
