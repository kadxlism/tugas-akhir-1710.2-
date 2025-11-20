# Time Tracker Module Documentation

## Overview
Complete Time Tracker module for the Project Management System with timer controls, manual entries, timesheets, approval workflow, and export functionality.

## Features Implemented

### 1. Timer Controls
- ✅ Start/Pause/Resume/Stop timer per task
- ✅ Timer only active if task status = "In Progress"
- ✅ Auto-stop when task becomes "Done"
- ✅ Real-time duration display

### 2. Manual Time Entry
- ✅ Create manual time entries with date, start/end time, duration, and notes
- ✅ Automatic duration calculation
- ✅ Validation and error handling

### 3. Total Time Per Task
- ✅ Calculate and display total approved time per task
- ✅ Formatted display (HH:MM:SS)

### 4. Timesheet Views
- ✅ Daily timesheet with date filter
- ✅ Weekly timesheet with week range filter
- ✅ Filter by user, project, date
- ✅ Summary statistics (total logs, total duration, total hours)

### 5. Time Log Status & Approval
- ✅ Status: pending / approved / rejected
- ✅ Admin/PM can approve/reject time logs
- ✅ Rejection reason tracking
- ✅ Approval history (approved_by, approved_at)

### 6. Auto Reminders
- ✅ Check for long-running timers (default: 8+ hours)
- ✅ Console command: `php artisan timers:check-long-running`
- ✅ Logging for monitoring
- ✅ Can be scheduled via cron

### 7. Export Functionality
- ✅ Export to CSV
- ✅ Export to XLSX
- ✅ Export to PDF (via Excel export for now)
- ✅ Filtered exports based on user/project/date/status

## Backend Structure

### Models
- `TimeTracker` - Main model with relationships and helper methods

### Controllers
- `TimeTrackerController` - All time tracker operations
- `TaskController` - Updated to auto-stop timers when task becomes "Done"

### Policies
- `TimeTrackerPolicy` - Authorization for approve/reject actions

### Exports
- `TimeLogExport` - Excel/CSV export class

### Commands
- `CheckLongRunningTimers` - Console command for checking long-running timers

### Migrations
- Updated `time_trackers` table with all required fields

## API Endpoints

### Timer Controls
- `GET /api/time-tracker/active` - Get active timer
- `POST /api/time-tracker/start` - Start timer
- `POST /api/time-tracker/{id}/pause` - Pause timer
- `POST /api/time-tracker/{id}/resume` - Resume timer
- `POST /api/time-tracker/{id}/stop` - Stop timer

### Time Logs
- `GET /api/time-tracker` - List time logs (with filters)
- `POST /api/time-tracker` - Create manual time entry
- `GET /api/time-tracker/{id}` - Get single time log
- `PUT /api/time-tracker/{id}` - Update time log (pending only)
- `DELETE /api/time-tracker/{id}` - Delete time log (pending only)

### Timesheet
- `GET /api/time-tracker/timesheet` - Get timesheet (daily/weekly)
- `GET /api/time-tracker/task/{taskId}/total` - Get total time per task

### Approval
- `POST /api/time-tracker/{id}/approve` - Approve time log (Admin/PM only)
- `POST /api/time-tracker/{id}/reject` - Reject time log (Admin/PM only)

### Export
- `GET /api/time-tracker/export?format=csv|xlsx|pdf` - Export time logs

### Utilities
- `GET /api/time-tracker/check-long-running` - Check for long-running timers

## Frontend Components

### Pages
- `TimeTracker.tsx` - Main page with tabs for all features

### Components
- `Timer.tsx` - Timer control component
- `ManualTimeEntry.tsx` - Manual time entry form
- `Timesheet.tsx` - Timesheet view with filters and export
- `TimeLogApproval.tsx` - Approval interface for Admin/PM

### API Service
- `time-tracker.ts` - All API calls for time tracker

### Types
- `time-tracker.ts` - TypeScript interfaces

## Setup Instructions

### 1. Run Migrations
```bash
cd backend
php artisan migrate
```

### 2. Schedule Long-Running Timer Check (Optional)
Add to your cron schedule:
```bash
* * * * * cd /path-to-project/backend && php artisan schedule:run >> /dev/null 2>&1
```

Or add to `routes/console.php`:
```php
Schedule::command('timers:check-long-running')->hourly();
```

### 3. Frontend Route
The Time Tracker page is available at `/time-tracker` route (already added to AppRoutes.tsx)

## Usage

### Starting a Timer
1. Navigate to Time Tracker page
2. Select a task with status "In Progress"
3. Click "Start" button
4. Timer will run until paused, resumed, or stopped

### Manual Time Entry
1. Go to "Manual Entry" tab
2. Select task, date, start/end times
3. Add optional notes
4. Click "Create Time Entry"

### Viewing Timesheet
1. Go to "Timesheet" tab
2. Select view type (Daily/Weekly)
3. Apply filters (date, project, etc.)
4. View summary and detailed logs
5. Export if needed

### Approving Time Logs (Admin/PM)
1. Go to "Approval" tab
2. View pending time logs
3. Click "Approve" or "Reject"
4. If rejecting, provide reason

## Business Rules

1. **Timer Restrictions**
   - Timer can only start for tasks with status "In Progress"
   - Timer auto-stops when task status changes to "Done"
   - Only one active timer per user at a time

2. **Time Log Updates**
   - Only pending time logs can be updated/deleted
   - Users can only update/delete their own time logs

3. **Approval**
   - Only Admin or Project Managers can approve/reject
   - Rejection requires a reason
   - Approved/rejected logs cannot be modified

4. **Duration Calculation**
   - Duration = (end_time - start_time) - paused_duration
   - Paused time is tracked separately

## Notes

- PDF export currently uses Excel export format (dompdf can be added if needed)
- Long-running timer check can be customized via command option: `--hours=8`
- All timestamps are stored in UTC, displayed in user's timezone (if configured)

