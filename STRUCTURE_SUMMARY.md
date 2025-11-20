# Time Tracker Module - Final Structure

## Backend Structure (Laravel 11)

### Controllers
- `app/Http/Controllers/Api/TimeController.php` - Main controller using Service pattern

### Services
- `app/Services/TimeLogService.php` - Business logic and calculations

### Requests (FormRequests)
- `app/Http/Requests/StartTimerRequest.php` - Validation for start timer
- `app/Http/Requests/PauseTimerRequest.php` - Validation for pause timer
- `app/Http/Requests/ResumeTimerRequest.php` - Validation for resume timer
- `app/Http/Requests/StopTimerRequest.php` - Validation for stop timer
- `app/Http/Requests/ManualTimeEntryRequest.php` - Validation for manual entry
- `app/Http/Requests/ApproveTimeLogRequest.php` - Validation for approval
- `app/Http/Requests/RejectTimeLogRequest.php` - Validation for rejection

### Resources (API Resources)
- `app/Http/Resources/TimeLogResource.php` - Consistent response format

### Models
- `app/Models/TimeLog.php` - Time log model with UUID support
- `app/Models/Task.php` - Updated with actual_time_minutes field

### Migrations
- `database/migrations/2025_11_20_022609_create_time_logs_table.php` - Time logs table
- `database/migrations/2025_11_20_022617_add_actual_time_minutes_to_tasks_table.php` - Add field to tasks

### Events & Notifications
- `app/Events/LongRunningTimerEvent.php` - Event for long-running timers
- `app/Notifications/LongRunningTimerNotification.php` - Notification class
- `app/Listeners/SendLongRunningTimerNotification.php` - Event listener

### Policies
- `app/Policies/TimeTrackerPolicy.php` - Authorization policies

## Frontend Structure (React 18 + Vite)

### API
- `src/api/time.ts` - All API calls for time tracker

### Store (Zustand)
- `src/stores/timeStore.ts` - Centralized state management

### Pages
- `src/pages/TaskDetail.tsx` - Task detail with live timer
- `src/pages/TimesheetPage.tsx` - Timesheet with filters and approval

### Components
- `src/components/time-tracker/Timer.tsx` - Timer component
- `src/components/time-tracker/ManualTimeEntry.tsx` - Manual entry form
- `src/components/time-tracker/Timesheet.tsx` - Timesheet component
- `src/components/time-tracker/TimeLogApproval.tsx` - Approval component

### Types
- `src/types/time-tracker.ts` - TypeScript interfaces

## API Routes

### Backend Routes (api.php)
```
POST   /api/time/start          - Start timer
POST   /api/time/pause          - Pause timer
POST   /api/time/resume          - Resume timer
POST   /api/time/stop           - Stop timer
POST   /api/time/manual          - Create manual entry
GET    /api/time/task/{task_id}  - Get time logs for task
GET    /api/time/active          - Get active timer
GET    /api/timesheet            - Get timesheet with filters
POST   /api/time/approve         - Approve time log
POST   /api/time/reject          - Reject time log
```

### Frontend Routes (AppRoutes.tsx)
```
/tasks/:taskId    - Task Detail Page
/timesheet        - Timesheet Page
```

## Naming Conventions

### Backend
- Controllers: `TimeController` (singular, descriptive)
- Services: `TimeLogService` (ModelName + Service)
- Requests: `StartTimerRequest`, `PauseTimerRequest`, etc. (Action + Model + Request)
- Resources: `TimeLogResource` (ModelName + Resource)
- Models: `TimeLog`, `Task` (singular, PascalCase)

### Frontend
- API files: `time.ts` (lowercase, singular)
- Stores: `timeStore.ts` (camelCase, descriptive)
- Pages: `TaskDetail.tsx`, `TimesheetPage.tsx` (PascalCase, descriptive)
- Components: `Timer.tsx`, `ManualTimeEntry.tsx` (PascalCase, descriptive)
- Types: `time-tracker.ts` (kebab-case, descriptive)

## Key Features Implemented

1. ✅ Controller + Service pattern
2. ✅ FormRequests for all validations
3. ✅ API Resources for consistent responses
4. ✅ Events/Notifications for timer reminders
5. ✅ Zustand store for state management
6. ✅ Task Detail Page with live timer
7. ✅ Timesheet Page with filters and approval
8. ✅ Duration calculated in backend
9. ✅ Auto-update tasks.actual_time_minutes
10. ✅ REST API routes as specified

