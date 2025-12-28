/**
 * TASK LIST SCREEN
 *
 * RTK Query Features Demonstrated:
 * ✅ FEATURE #1: Automatic caching
 * ✅ FEATURE #2: Request deduplication
 * ✅ FEATURE #5: Loading/error/success states
 * ✅ FEATURE #6: Pull to refresh (refetch)
 * ✅ FEATURE #7: Polling (auto-refresh every 30s)
 * ✅ FEATURE #10: No normalization (use data directly)
 */

import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useGetTasksQuery } from '../api/tasks.api';
import { TaskItem } from '../components/tasks/TaskItem';
import { TaskFilter } from '../components/tasks/TaskFilter';
import { Loader } from '../components/common/Loader';
import { ErrorView } from '../components/common/ErrorView';
import { Button } from '../components/common/Button';
import { useAppSelector } from '../app/hooks';

export const TaskListScreen = ({ navigation }: any) => {
  const { colors, spacing, typography } = useTheme();
  const isOnline = useAppSelector((state) => state.ui.isOnline);

  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);

  // FEATURE #5 #7: RTK Query hook with polling
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useGetTasksQuery(
    {
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
    },
    {
      pollingInterval: 30000, // FEATURE #7: Poll every 30 seconds
    }
  );

  // FEATURE #5: Loading state
  if (isLoading) {
    return <Loader />;
  }

  // FEATURE #5: Error state
  if (isError) {
    return (
      <ErrorView
        message={(error as any)?.data?.message || 'Failed to load tasks'}
        onRetry={refetch}
      />
    );
  }

  // FEATURE #10: Use data directly (no normalization)
  console.log('Tasks API response:', data);
  const tasks = data?.data?.tasks || [];
  console.log('Extracted tasks:', tasks);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <View style={{ padding: spacing.md }}>
            <View style={styles.header}>
              <Text style={[typography.h2, { color: colors.text }]}>
                My Tasks
              </Text>
              <Button
                title="+ Add"
                onPress={() => navigation.navigate('AddEditTask')}
                disabled={!isOnline}
              />
            </View>

            {!isOnline && (
              <Text style={[typography.caption, { color: colors.error }]}>
                Offline - Showing cached data
              </Text>
            )}

            <TaskFilter
              selectedStatus={statusFilter}
              selectedPriority={priorityFilter}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
            />
          </View>
        )}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: spacing.md }}>
            <TaskItem
              task={item}
              onPress={() => {
                console.log('Navigating to TaskDetail with ID:', item.id);
                console.log('Full task item:', item);
                navigation.navigate('TaskDetail', { taskId: item.id });
              }}
            />
          </View>
        )}
        ListEmptyComponent={() => (
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
            ]}>
            No tasks found
          </Text>
        )}
        // FEATURE #6: Pull to refresh
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
});
