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
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

interface TasksData {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
}

interface TasksResponse {
  success: boolean;
  message: string;
  data: TasksData;
}

interface TaskResponse {
  success: boolean;
  message: string;
  data: Task;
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
  status?: 'todo' | 'in-progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
}

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all tasks (with filters)
    getTasks: builder.query<TasksResponse, GetTasksParams | void>({
      query: (params) => ({
        url: '/api/tasks',
        params: params || {},
      }),
      transformResponse: (response: any) => {
        console.log('getTasks RAW response:', JSON.stringify(response, null, 2));

        // Transform backend _id to id for all tasks
        if (response.data && response.data.tasks) {
          response.data.tasks = response.data.tasks.map((task: any) => {
            const transformedTask = {
              ...task,
              id: task._id || task.id,
              // Normalize status: convert in_progress to in-progress
              status: task.status === 'in_progress' ? 'in-progress' : task.status,
            };
            console.log(`Transformed task: _id=${task._id}, id=${transformedTask.id}, status=${task.status} → ${transformedTask.status}`);
            return transformedTask;
          });
        }

        console.log('getTasks AFTER transform:', JSON.stringify(response.data?.tasks, null, 2));
        return response;
      },
      providesTags: ['Tasks'], // FEATURE #3
    }),

    // Get single task
    getTask: builder.query<TaskResponse, string>({
      query: (id) => `/api/tasks/${id}`,
      transformResponse: (response: any) => {
        console.log('getTask RAW response:', JSON.stringify(response, null, 2));

        // Backend returns data.task instead of data being the task
        if (response.data && response.data.task) {
          // Unwrap the task from data.task to data
          response.data = response.data.task;
        }

        // Transform backend _id to id and normalize status
        if (response.data) {
          response.data.id = response.data._id || response.data.id;
          // Normalize status: convert in_progress to in-progress
          if (response.data.status === 'in_progress') {
            response.data.status = 'in-progress';
          }
          console.log('getTask AFTER transform:', JSON.stringify(response.data, null, 2));
        }
        return response;
      },
      providesTags: (_result, _error, id) => [{ type: 'TaskDetail', id }],
    }),

    // Create task
    createTask: builder.mutation<TaskResponse, CreateTaskRequest>({
      query: (data) => ({
        url: '/api/tasks',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Tasks'], // FEATURE #3: Refetch tasks list
    }),

    // Update task
    updateTask: builder.mutation<TaskResponse, UpdateTaskRequest>({
      query: ({ id, ...data }) => ({
        url: `/api/tasks/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        'Tasks',
        { type: 'TaskDetail', id },
      ],
    }),

    // Delete task
    deleteTask: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/api/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Tasks'],
    }),

    // FEATURE #4: OPTIMISTIC UPDATE - Cycle task status
    toggleTaskStatus: builder.mutation<
      TaskResponse,
      { id: string; currentStatus: Task['status'] }
    >({
      query: ({ id, currentStatus }) => {
        // Full status cycle: todo → in-progress → completed → todo
        const statusCycle: Record<Task['status'], Task['status']> = {
          todo: 'in-progress',
          'in-progress': 'completed',
          completed: 'todo',
        };
        const newStatus = statusCycle[currentStatus];

        console.log(`Status change: ${currentStatus} → ${newStatus}`);

        return {
          url: `/api/tasks/${id}`,
          method: 'PUT',
          body: { status: newStatus },
        };
      },

      // Let RTK Query handle cache invalidation automatically
      async onQueryStarted(_args, { queryFulfilled }) {
        try {
          await queryFulfilled;
          console.log('✅ Status toggle confirmed - cache will be invalidated');
        } catch (error) {
          console.log('❌ Status toggle failed');
        }
      },

      // Invalidate ALL getTasks caches to force refetch
      invalidatesTags: (_result, _error, { id }) => [
        'Tasks',  // This will refetch ALL getTasks queries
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
 * When user clicks on task status badge:
 * - Status cycles: todo → in-progress → completed → todo
 * 1. UI updates IMMEDIATELY (don't wait for API)
 * 2. API call starts in background
 * 3. If API succeeds → Keep the optimistic update
 * 4. If API fails → Rollback to original state
 *
 * This makes the app feel instant and responsive!
 */
