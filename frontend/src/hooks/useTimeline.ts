import { useEffect, useCallback, useRef } from 'react';
import { getTimeline, TimelineActivity } from '@/api/time';
import { TimeLogFilters } from '@/types/time-tracker';
import { useTimelineStore } from '@/stores/timelineStore';

export const useTimeline = () => {
  const {
    activities,
    filters,
    nextCursor,
    hasMore,
    isLoading,
    error,
    setActivities,
    appendActivities,
    setFilters,
    setNextCursor,
    setHasMore,
    setLoading,
    setError,
    reset,
  } = useTimelineStore();

  const filtersRef = useRef(filters);

  // Update ref when filters change
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const loadTimeline = useCallback(
    async (cursor?: string, resetList = false) => {
      setLoading(true);
      setError(null);

      try {
        const response = await getTimeline(filtersRef.current, cursor);
        const newActivities = response.data.data.activities;

        if (resetList || !cursor) {
          setActivities(newActivities);
        } else {
          appendActivities(newActivities);
        }

        setNextCursor(response.data.data.next_cursor);
        setHasMore(response.data.data.has_more);
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message || 'Failed to load timeline';
        setError(errorMessage);
        console.error('Error loading timeline:', err);
      } finally {
        setLoading(false);
      }
    },
    [setActivities, appendActivities, setNextCursor, setHasMore, setLoading, setError]
  );

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore && nextCursor) {
      loadTimeline(nextCursor, false);
    }
  }, [isLoading, hasMore, nextCursor, loadTimeline]);

  const updateFilters = useCallback(
    (newFilters: TimeLogFilters) => {
      setFilters(newFilters);
    },
    [setFilters]
  );

  const clearFilters = useCallback(() => {
    setFilters({});
  }, [setFilters]);

  // Load timeline when filters change
  useEffect(() => {
    loadTimeline(undefined, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)]);

  return {
    activities,
    filters,
    nextCursor,
    hasMore,
    isLoading,
    error,
    loadTimeline,
    loadMore,
    updateFilters,
    clearFilters,
    reset,
  };
};
