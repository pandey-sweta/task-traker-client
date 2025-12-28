/**
 * TASKS API
 * FEATURE #4: Optimistic updates for task status toggle
 * FEATURE #3: Cache invalidation
 * FEATURE #10: No normalization - use server response directly
 */

import { baseApi } from './baseApi';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

interface TasksResponse {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
}

interface GetTasksParams {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
}

interface CreateTaskRequest {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

interface UpdateTaskRequest {
  id: string;
  title?: string;
  description?: string;
  status?: 'todo' | 'in_progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
}

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all tasks (with filters)
    getTasks: builder.query<TasksResponse, GetTasksParams | void>({
      query: (params = {}) => ({
        url: '/api/tasks',
        params,
      }),
      providesTags: ['Tasks'], // FEATURE #3
    }),

    // Get single task
    getTask: builder.query<Task, string>({
      query: (id) => `/api/tasks/${id}`,
      providesTags: (result, error, id) => [{ type: 'TaskDetail', id }],
    }),

    // Create task
    createTask: builder.mutation<Task, CreateTaskRequest>({
      query: (data) => ({
        url: '/api/tasks',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Tasks'], // FEATURE #3: Refetch tasks list
    }),

    // Update task
    updateTask: builder.mutation<Task, UpdateTaskRequest>({
      query: ({ id, ...data }) => ({
        url: `/api/tasks/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        'Tasks',
        { type: 'TaskDetail', id },
      ],
    }),

    // Delete task
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tasks'],
    }),

    // FEATURE #4: OPTIMISTIC UPDATE - Toggle task status
    toggleTaskStatus: builder.mutation<
      Task,
      { id: string; currentStatus: Task['status'] }
    >({
      query: ({ id, currentStatus }) => {
        const newStatus =
          currentStatus === 'completed' ? 'todo' : 'completed';
        return {
          url: `/api/tasks/${id}`,
          method: 'PUT',
          body: { status: newStatus },
        };
      },

      // OPTIMISTIC UPDATE LOGIC
      async onQueryStarted({ id, currentStatus }, { dispatch, queryFulfilled }) {
        const newStatus =
          currentStatus === 'completed' ? 'todo' : 'completed';

        // STEP 1: Optimistically update cache BEFORE API call
        const patchResult = dispatch(
          tasksApi.util.updateQueryData('getTasks', undefined, (draft) => {
            const task = draft.tasks.find((t) => t.id === id);
            if (task) {
              task.status = newStatus;
              task.updatedAt = new Date().toISOString();
            }
          })
        );

        try {
          // STEP 2: Wait for API response
          await queryFulfilled;
          // Success! Optimistic update stays
        } catch {
          // STEP 3: API failed - rollback optimistic update
          patchResult.undo();
        }
      },

      invalidatesTags: (result, error, { id }) => [
        { type: 'TaskDetail', id },
      ],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useToggleTaskStatusMutation,
} = tasksApi;

/**
 * OPTIMISTIC UPDATE EXPLAINED:
 *
 * When user toggles task status:
 * 1. UI updates IMMEDIATELY (don't wait for API)
 * 2. API call starts in background
 * 3. If API succeeds → Keep the optimistic update
 * 4. If API fails → Rollback to original state
 *
 * This makes the app feel instant and responsive!
 */
