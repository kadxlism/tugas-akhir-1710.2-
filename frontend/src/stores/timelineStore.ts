import { create } from 'zustand';
import { TimelineActivity } from '@/api/time';
import { TimeLogFilters } from '@/types/time-tracker';

interface TimelineState {
  activities: TimelineActivity[];
  filters: TimeLogFilters;
  nextCursor: string | null;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setActivities: (activities: TimelineActivity[]) => void;
  appendActivities: (activities: TimelineActivity[]) => void;
  setFilters: (filters: TimeLogFilters) => void;
  clearFilters: () => void;
  setNextCursor: (cursor: string | null) => void;
  setHasMore: (hasMore: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  activities: [],
  filters: {},
  nextCursor: null,
  hasMore: false,
  isLoading: false,
  error: null,
};

export const useTimelineStore = create<TimelineState>((set) => ({
  ...initialState,

  setActivities: (activities) => set({ activities }),

  appendActivities: (activities) =>
    set((state) => ({
      activities: [...state.activities, ...activities],
    })),

  setFilters: (filters) => set({ filters }),

  clearFilters: () => set({ filters: {} }),

  setNextCursor: (cursor) => set({ nextCursor: cursor }),

  setHasMore: (hasMore) => set({ hasMore }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));

