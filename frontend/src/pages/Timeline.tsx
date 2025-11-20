import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useMemo } from 'react';
import { TimelineActivity } from '@/api/time';
import { useTimeline } from '@/hooks/useTimeline';
import TimelineFilters from '@/components/timeline/TimelineFilters';
import TimelineEmpty from '@/components/timeline/TimelineEmpty';
import TimelineLoading from '@/components/timeline/TimelineLoading';
import TimelineError from '@/components/timeline/TimelineError';

dayjs.extend(relativeTime);

const Timeline = () => {
  const {
    activities,
    filters,
    hasMore,
    isLoading,
    error,
    loadMore,
    updateFilters,
    clearFilters,
    loadTimeline,
  } = useTimeline();

  const hasActiveFilters = Object.keys(filters).some(
    (key) => filters[key as keyof typeof filters] !== undefined && filters[key as keyof typeof filters] !== ''
  );

  const getActivityTitle = (type: TimelineActivity['type']) => {
    switch (type) {
      case 'timer_started':
        return 'Timer dimulai';
      case 'timer_paused':
        return 'Timer dijeda';
      case 'timer_resumed':
        return 'Timer dilanjutkan';
      case 'timer_stopped':
        return 'Timer dihentikan';
      case 'manual_entry':
        return 'Entri waktu manual';
      case 'approved':
        return 'Time log disetujui';
      case 'rejected':
        return 'Time log ditolak';
      case 'task_created':
        return 'Tugas dibuat';
      default:
        return 'Aktivitas';
    }
  };

  const getStatusBadge = (status: string, isPlaceholder?: boolean) => {
    if (isPlaceholder) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    switch (status) {
      case 'approved':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    }
  };

  const getTaskStatusBadge = (status?: string) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      case 'in_progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'done':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const formatDuration = (minutes: number) => {
    if (!minutes) return '-';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}j ${mins}m` : `${hours}j`;
  };

  const renderActivityCell = (activity: TimelineActivity) => {
    const baseIconClass =
      'w-10 h-10 rounded-xl flex items-center justify-center shadow-inner border border-white/50';

    const iconMap = {
      timer_started: { bg: 'bg-linear-to-br from-emerald-200 to-emerald-300', icon: '▶' },
      timer_paused: { bg: 'bg-linear-to-br from-yellow-200 to-yellow-300', icon: '❚❚' },
      timer_resumed: { bg: 'bg-linear-to-br from-sky-200 to-sky-300', icon: '⏵' },
      timer_stopped: { bg: 'bg-linear-to-br from-rose-200 to-rose-300', icon: '■' },
      manual_entry: { bg: 'bg-linear-to-br from-purple-200 to-purple-300', icon: '✎' },
      approved: { bg: 'bg-linear-to-br from-green-200 to-green-300', icon: '✔' },
      rejected: { bg: 'bg-linear-to-br from-red-200 to-red-300', icon: '✖' },
      task_created: { bg: 'bg-linear-to-br from-indigo-200 to-indigo-300', icon: '＋' },
    } as const;

    const meta = iconMap[activity.type] || iconMap.task_created;

    return (
      <div className="flex items-start gap-3">
        <div className={`${baseIconClass} ${meta.bg}`}>
          <span className="text-sm font-semibold text-white drop-shadow">{meta.icon}</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{getActivityTitle(activity.type)}</p>
          <p className="text-xs text-gray-500">
            {activity.note
              ? activity.note
              : activity.is_placeholder
                ? 'Belum ada log waktu. Mulai timer dari halaman tugas untuk mencatat aktivitas.'
                : 'Tidak ada catatan tambahan.'}
          </p>
        </div>
      </div>
    );
  };

  const renderAssignmentCell = (activity: TimelineActivity) => (
    <div className="space-y-1">
      <div className="text-sm font-semibold text-gray-900">
        {activity.task?.title || 'Tugas'}
      </div>
      <p className="text-xs text-gray-500">
        Project: <span className="font-medium text-gray-800">{activity.project?.name || '-'}</span>
      </p>
      <p className="text-xs text-gray-500">
        User:{' '}
        <span className="font-medium text-gray-800">
          {activity.user?.name || 'Belum ditugaskan'}
        </span>
      </p>
    </div>
  );

  const renderStatusCell = (activity: TimelineActivity) => (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
            activity.status,
            activity.is_placeholder
          )}`}
        >
          {activity.is_placeholder
            ? 'Belum ada log'
            : activity.status === 'approved'
            ? 'Approved'
            : activity.status === 'rejected'
            ? 'Rejected'
            : 'Pending'}
        </span>
        {activity.task?.status && (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getTaskStatusBadge(
              activity.task.status
            )}`}
          >
            {activity.task.status === 'todo'
              ? 'Belum dikerjakan'
              : activity.task.status === 'in_progress'
              ? 'Sedang dikerjakan'
              : activity.task.status === 'review'
              ? 'Review'
              : 'Selesai'}
          </span>
        )}
      </div>
      {!activity.is_placeholder && (
        <p className="text-xs text-gray-500">
          Durasi: <span className="font-semibold text-gray-800">{formatDuration(activity.duration_minutes)}</span>
        </p>
      )}
    </div>
  );

  const renderTimeCell = (activity: TimelineActivity) => {
    const timestamp = dayjs(activity.timestamp);
    const start = activity.start_time ? dayjs(activity.start_time) : timestamp;
    return (
      <div className="text-sm text-gray-900 space-y-1">
        <div>
          <p className="font-semibold">{start.format('DD MMM YYYY')}</p>
          <p className="text-xs text-gray-500">{start.format('HH:mm')}</p>
        </div>
        <p className="text-xs text-gray-400">{timestamp.fromNow()}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-white p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header + Filters */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100">
          <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-linear-to-br from-white to-blue-100 rounded-xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-black">
                  Time Tracker Timeline
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Kelola catatan waktu tugas dan aktivitas tim
                </p>
              </div>
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="self-start sm:self-auto bg-linear-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl shadow-sm hover:shadow-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="p-4 sm:p-6 lg:p-8 space-y-4">
            <TimelineFilters
              filters={filters}
              onFiltersChange={updateFilters}
              onClearFilters={clearFilters}
            />

            {hasActiveFilters && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-blue-700">Filter aktif:</span>{' '}
                {filters.user_id && `User ID: ${filters.user_id}, `}
                {filters.project_id && `Project ID: ${filters.project_id}, `}
                {filters.start_date && `Start: ${filters.start_date}, `}
                {filters.end_date && `End: ${filters.end_date}, `}
                {filters.status && `Status Approval: ${filters.status === 'pending' ? 'Pending' : filters.status === 'approved' ? 'Approved' : 'Rejected'}, `}
                {filters.task_status && `Status Tugas: ${
                  filters.task_status === 'todo' ? 'Belum Dikerjakan' :
                  filters.task_status === 'in_progress' ? 'Sedang Dalam Proses' :
                  filters.task_status === 'review' ? 'Review' :
                  filters.task_status === 'done' ? 'Selesai' :
                  filters.task_status
                }`}
              </div>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-white rounded-2xl shadow border border-red-100 p-4 sm:p-6">
            <TimelineError error={error} onRetry={() => loadTimeline()} />
          </div>
        )}

        {/* Stats Summary */}
        {activities.length > 0 && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl shadow p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Activities</p>
                  <p className="text-2xl font-bold text-black">
                    {activities.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Pending</p>
                  <p className="text-2xl font-bold text-black">
                    {activities.filter((a) => a.status === 'pending').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-yellow-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow p-4 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Approved</p>
                  <p className="text-2xl font-bold text-black">
                    {activities.filter((a) => a.status === 'approved').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Timeline Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-0">
            {isLoading && activities.length === 0 ? (
              <div className="py-12">
                <TimelineLoading />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-linear-to-r from-blue-600 to-blue-700">
                    <tr>
                      <th className="px-4 sm:px-6 lg:px-8 py-4 text-left text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                        Aktivitas
                      </th>
                      <th className="px-4 sm:px-6 lg:px-8 py-4 text-left text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                        Task & Project
                      </th>
                      <th className="px-4 sm:px-6 lg:px-8 py-4 text-left text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 sm:px-6 lg:px-8 py-4 text-left text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">
                        Waktu
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {activities.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 sm:px-6 lg:px-8 py-12 text-center">
                          <TimelineEmpty />
                          {hasActiveFilters && (
                            <div className="mt-4">
                              <p className="text-sm text-gray-600">
                                Tidak ada aktivitas yang sesuai dengan filter yang dipilih.
                              </p>
                              <button
                                onClick={clearFilters}
                                className="text-sm text-blue-600 hover:text-blue-800 underline mt-2"
                              >
                                Hapus semua filter untuk melihat semua aktivitas
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ) : (
                      activities.map((activity) => (
                        <tr key={activity.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 sm:px-6 lg:px-8 py-4 align-top">
                            {renderActivityCell(activity)}
                          </td>
                          <td className="px-4 sm:px-6 lg:px-8 py-4 align-top">
                            {renderAssignmentCell(activity)}
                          </td>
                          <td className="px-4 sm:px-6 lg:px-8 py-4 align-top">
                            {renderStatusCell(activity)}
                          </td>
                          <td className="px-4 sm:px-6 lg:px-8 py-4 align-top">
                            {renderTimeCell(activity)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activities.length > 0 && (
              <div className="px-4 sm:px-6 lg:px-8 py-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs sm:text-sm text-gray-500">
                  Menampilkan {activities.length} aktivitas
                </p>
                {hasMore && (
                  <button
                    onClick={loadMore}
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-blue-500 to-blue-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        <span>Loading...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                        <span>Load More</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
