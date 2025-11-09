/**
 * Custom Hook to fetch videos from backend
 */

import { useState, useEffect, useCallback } from 'react';
import { videoService } from '@/src/services/videoService';
import type { Video } from '@/src/types';

interface UseVideosResult {
    videos: Video[];
    loading: boolean;
    error: string | null;
    refreshing: boolean;
    hasMore: boolean;
    loadMore: () => Promise<void>;
    refresh: () => Promise<void>;
}

export function useVideos(initialPage = 1, limit = 10): UseVideosResult {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(initialPage);
    const [hasMore, setHasMore] = useState(true);

    const fetchVideos = useCallback(
        async (pageNum: number, isRefresh = false) => {
            try {
                const response = await videoService.getVideos(pageNum, limit);

                if (response.success && response.data) {
                    if (isRefresh) {
                        setVideos(response.data.videos);
                    } else {
                        setVideos((prev) => [
                            ...prev,
                            ...response.data!.videos,
                        ]);
                    }

                    const totalPages = Math.ceil(response.data.total / limit);
                    setHasMore(pageNum < totalPages);
                    setError(null);
                } else {
                    setError(response.error || 'Failed to load videos');
                }
            } catch (err) {
                console.error('Error fetching videos:', err);
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to load videos',
                );
            }
        },
        [limit],
    );

    const loadMore = async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        const nextPage = page + 1;
        await fetchVideos(nextPage, false);
        setPage(nextPage);
        setLoading(false);
    };

    const refresh = async () => {
        setRefreshing(true);
        setPage(1);
        await fetchVideos(1, true);
        setRefreshing(false);
    };

    useEffect(() => {
        const loadInitial = async () => {
            setLoading(true);
            await fetchVideos(initialPage, true);
            setLoading(false);
        };

        loadInitial();
    }, [fetchVideos, initialPage]);

    return {
        videos,
        loading,
        error,
        refreshing,
        hasMore,
        loadMore,
        refresh,
    };
}
