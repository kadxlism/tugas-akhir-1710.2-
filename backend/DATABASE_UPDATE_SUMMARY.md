# Database Structure Update Summary

## Changes Made

### 1. New `time_logs` Table (UUID-based)
- **id**: UUID (primary key)
- **task_id**: UUID (foreign key to tasks)
- **user_id**: UUID (foreign key to users)
- **start_time**: datetime
- **end_time**: datetime (nullable)
- **duration_minutes**: integer (default 0)
- **note**: text (nullable)
- **status**: enum('pending', 'approved', 'rejected') (default 'pending')
- **paused_at**: datetime (nullable) - for pause/resume functionality
- **paused_duration_minutes**: integer (default 0) - total paused time
- **timestamps**: created_at, updated_at

### 2. Updated `tasks` Table
- **actual_time_minutes**: integer (default 0) - total approved time for the task

## Important Notes

### Foreign Key Constraints
The foreign key constraints in `time_logs` migration are **commented out** because:
- The `tasks` and `users` tables currently use integer IDs (bigIncrements)
- `time_logs` uses UUIDs for `task_id` and `user_id`
- Foreign key constraints require matching data types

**To enable foreign keys:**
1. Convert `tasks` and `users` tables to use UUIDs, OR
2. Change `time_logs.task_id` and `time_logs.user_id` to use integer IDs instead of UUIDs

### Model Updates
- `TimeTracker` model renamed to `TimeLog`
- Uses `HasUuids` trait for UUID primary keys
- Updated field names: `duration_minutes`, `note`, `paused_duration_minutes`

### Controller Updates
- All references updated from `TimeTracker` to `TimeLog`
- Duration calculations now use minutes instead of seconds
- Field names updated throughout

### Frontend Updates Needed
- Update components to use `duration_minutes` instead of `duration`
- Update to use `note` instead of `notes`
- Update ID types from `number` to `string` (UUIDs)
- Update time formatting to work with minutes

## Migration Steps

1. Run migrations:
   ```bash
   php artisan migrate
   ```

2. If foreign key errors occur:
   - Uncomment the foreign key lines in migration if tasks/users use UUIDs
   - OR keep them commented and handle relationships in code

3. Update existing data (if any):
   - Convert any existing time tracker data to new structure
   - Update task actual_time_minutes from approved time logs

## API Changes

- All endpoints now return/accept UUIDs for IDs
- Duration is in minutes, not seconds
- Field name changed: `notes` → `note`

