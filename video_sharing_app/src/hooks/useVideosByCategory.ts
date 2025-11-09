/**
 * useVideosByCategory Hook
 * Fetch videos by category with pagination
 */

import { useState, useEffect, useCallback } from 'react';
import { videoService } from '../services/videoService';
import { Video } from '../types';

export const useVideosByCategory = (
    category: string,
    initialPage = 1,
    initialLimit = 20,
) => {
    const [videos, setVideos] = useState<Video[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(initialPage);
    const [hasMore, setHasMore] = useState(true);

    const fetchVideos = useCallback(
        async (pageNum: number, isRefreshing = false) => {
            if (loading && !isRefreshing) return;

            try {
                if (isRefreshing) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }
                setError(null);

                const response = await videoService.getVideosByCategory(
                    category,
                    pageNum,
                    initialLimit,
                );

                // @ts-ignore
                const responseData = response?.data || response;

                // @ts-ignore
                const responseVideos = responseData?.videos || [];

                if (isRefreshing || pageNum === 1) {
                    setVideos(responseVideos);
                } else {
                    setVideos((prev) => [...prev, ...responseVideos]);
                }

                // @ts-ignore
                setHasMore(
                    responseData?.pagination?.page <
                        responseData?.pagination?.totalPages,
                );
                setPage(pageNum);
            } catch (err: any) {
                console.error('Fetch videos by category error:', err);
                setError(
                    err.response?.data?.error ||
                        err.message ||
                        'Failed to load videos',
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [category, initialLimit, loading],
    );

    useEffect(() => {
        fetchVideos(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [category]);

    const loadMore = useCallback(() => {
        if (hasMore && !loading) {
            fetchVideos(page + 1);
        }
    }, [hasMore, loading, page, fetchVideos]);

    const refresh = useCallback(() => {
        setPage(1);
        setHasMore(true);
        fetchVideos(1, true);
    }, [fetchVideos]);

    return {
        videos,
        loading,
        refreshing,
        error,
        hasMore,
        loadMore,
        refresh,
    };
};
