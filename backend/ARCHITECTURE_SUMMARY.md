# Time Tracker Architecture Summary

## Backend Architecture (Laravel 11)

### 1. Controller + Service Pattern
- **TimeController**: Handles HTTP requests, uses FormRequests for validation, returns API Resources
- **TimeLogService**: Contains all business logic, calculations, and data operations

### 2. FormRequests (Validation)
- `StartTimerRequest`: Validates timer start requests
- `ManualTimeEntryRequest`: Validates manual time entry
- `ApproveTimeLogRequest`: Validates approval requests
- `RejectTimeLogRequest`: Validates rejection with reason

### 3. API Resources
- `TimeLogResource`: Consistent response format for time logs
- Includes formatted duration, relationships, and computed fields

### 4. Events & Notifications
- `LongRunningTimerEvent`: Dispatched when timer runs > 8 hours
- `LongRunningTimerNotification`: Sends email/database notification
- `SendLongRunningTimerNotification`: Listener that sends notifications

### 5. Routes (REST API)
```
POST   /api/time/start          - Start timer
POST   /api/time/pause          - Pause timer
POST   /api/time/resume         - Resume timer
POST   /api/time/stop           - Stop timer
POST   /api/time/manual         - Create manual entry
GET    /api/time/task/{task_id} - Get time logs for task
GET    /api/time/active         - Get active timer
GET    /api/timesheet           - Get timesheet with filters
POST   /api/time/approve        - Approve time log
POST   /api/time/reject         - Reject time log
```

### 6. Business Logic
- Duration calculated in backend (minutes)
- `tasks.actual_time_minutes` updated automatically when log is approved
- Timer auto-stops when task status changes to "done"
- Only one active timer per user

## Frontend Architecture (React 18 + Vite)

### 1. State Management (Zustand)
- `timeTrackerStore`: Centralized state for timer operations
- Actions: start, pause, resume, stop, fetch active timer

### 2. Pages
- **TaskDetail**: Live timer (hh:mm:ss), start/pause/stop, log list, total time summary
- **TimesheetPage**: Filters, table of logs, approve/reject modal

### 3. API Integration
- Axios-based API service
- Consistent response handling with success/error format
- TypeScript types for type safety

## Key Features

1. **Live Timer**: Real-time display with automatic updates
2. **Duration Calculation**: All calculations done in backend
3. **Auto-updates**: Task actual_time_minutes updated on approval
4. **Reminders**: Event-driven notifications for long-running timers
5. **Consistent API**: All responses use API Resources
6. **Type Safety**: Full TypeScript coverage

## Database Structure

- `time_logs`: UUID-based table with duration_minutes
- `tasks.actual_time_minutes`: Auto-updated field
- Foreign keys commented out (tasks/users use integer IDs)

