import { useState, useEffect } from 'react';
import Timer from '@/components/time-tracker/Timer';
import ManualTimeEntry from '@/components/time-tracker/ManualTimeEntry';
import Timesheet from '@/components/time-tracker/Timesheet';
import TimeLogApproval from '@/components/time-tracker/TimeLogApproval';
import { getTasks } from '@/api/alltasks';
import { getTotalTimePerTask } from '@/api/time-tracker';
import { useAuth } from '@/contexts/useAuth';

export default function TimeTrackerPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'timer' | 'manual' | 'timesheet' | 'approval'>('timer');
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<number | undefined>();
  const [taskTotalTime, setTaskTotalTime] = useState<any>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    if (selectedTaskId) {
      loadTaskTotalTime();
    }
  }, [selectedTaskId]);

  const loadTasks = async () => {
    try {
      const response = await getTasks(1, 100);
      // Filter tasks that are in progress (backend uses 'in_progress')
      setTasks(response.data.data.filter((t: any) => t.status === 'in_progress'));
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const loadTaskTotalTime = async () => {
    if (!selectedTaskId) return;
    try {
      const response = await getTotalTimePerTask(selectedTaskId);
      setTaskTotalTime(response.data);
    } catch (error) {
      console.error('Error loading task total time:', error);
    }
  };

  const isAdminOrPM = user?.is_admin || false; // Adjust based on your role system

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Time Tracker</h1>

      <div className="mb-4 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('timer')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'timer'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Timer
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'manual'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Manual Entry
          </button>
          <button
            onClick={() => setActiveTab('timesheet')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'timesheet'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Timesheet
          </button>
          {isAdminOrPM && (
            <button
              onClick={() => setActiveTab('approval')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'approval'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Approval
            </button>
          )}
        </nav>
      </div>

      {activeTab === 'timer' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Select Task</h2>
            <select
              value={selectedTaskId || ''}
              onChange={(e) => setSelectedTaskId(e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a task (In Progress only)</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title} - {task.project?.name || 'N/A'}
                </option>
              ))}
            </select>
          </div>

          {selectedTaskId && taskTotalTime && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Total Time for This Task</h3>
              <p className="text-2xl font-bold text-blue-600">{taskTotalTime.formatted}</p>
              <p className="text-sm text-blue-700">
                ({taskTotalTime.hours} hours, {taskTotalTime.minutes} minutes)
              </p>
            </div>
          )}

          <Timer taskId={selectedTaskId} onTimerUpdate={loadTaskTotalTime} />
        </div>
      )}

      {activeTab === 'manual' && (
        <ManualTimeEntry onSuccess={() => setActiveTab('timesheet')} />
      )}

      {activeTab === 'timesheet' && <Timesheet />}

      {activeTab === 'approval' && isAdminOrPM && <TimeLogApproval />}
    </div>
  );
}

