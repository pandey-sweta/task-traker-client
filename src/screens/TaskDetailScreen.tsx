/**
 * TASK DETAIL SCREEN
 * FEATURE #3: Cache invalidation on delete
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useGetTaskQuery, useDeleteTaskMutation } from '../api/tasks.api';
import { Loader } from '../components/common/Loader';
import { ErrorView } from '../components/common/ErrorView';
import { Button } from '../components/common/Button';
import { useAppSelector } from '../app/hooks';

export const TaskDetailScreen = ({ route, navigation }: any) => {
  const { taskId } = route.params;
  const { colors, spacing, typography } = useTheme();
  const isOnline = useAppSelector((state) => state.ui.isOnline);

  const { data: response, isLoading, isError, error } = useGetTaskQuery(taskId);
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  // Debug logging
  console.log('============ TASK DETAIL SCREEN ============');
  console.log('Task ID from params:', taskId);
  console.log('isLoading:', isLoading);
  console.log('isError:', isError);
  console.log('error:', JSON.stringify(error, null, 2));
  console.log('Full response:', JSON.stringify(response, null, 2));
  console.log('Task data:', response?.data);
  console.log('==========================================');

  const handleDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(taskId).unwrap();
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', 'Failed to delete task');
          }
        },
      },
    ]);
  };

  if (isLoading) {
    console.log('Showing loader...');
    return <Loader />;
  }

  if (isError) {
    console.log('Showing error view. Error details:', error);
    return <ErrorView message="Failed to load task" />;
  }

  // Handle the case where data might still be wrapped in {task: {...}}
  let task = response?.data;

  // If the data is wrapped, unwrap it
  if (task && 'task' in task && !task.title) {
    console.log('Unwrapping task from response.data.task');
    task = (task as any).task;
  }

  console.log('Final task object:', task);
  console.log('Task title:', task?.title);
  console.log('Task priority:', task?.priority);
  console.log('Task status:', task?.status);

  if (!task || !task.title) {
    console.log('No valid task found in response');
    return <ErrorView message="Task not found" />;
  }

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return colors.priorityHigh;
      case 'medium':
        return colors.priorityMedium;
      case 'low':
        return colors.priorityLow;
    }
  };

  const getStatusColor = () => {
    switch (task.status) {
      case 'completed':
        return colors.statusCompleted;
      case 'in-progress':
        return colors.statusInProgress;
      case 'todo':
        return colors.statusTodo;
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg }}>
      <View
        style={[
          styles.priorityBadge,
          {
            backgroundColor: getPriorityColor(),
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            borderRadius: spacing.sm,
            alignSelf: 'flex-start',
            marginBottom: spacing.md,
          },
        ]}>
        <Text style={[typography.caption, { color: colors.textInverse }]}>
          {(task.priority || 'unknown').toUpperCase()} PRIORITY
        </Text>
      </View>

      <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.md }]}>
        {task.title || 'Untitled Task'}
      </Text>

      <View
        style={[
          styles.statusBadge,
          {
            backgroundColor: getStatusColor(),
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: spacing. sm,
            alignSelf: 'flex-start',
            marginBottom: spacing.lg,
           },
        ]}>
        <Text style={[typography.bodySmall, { color: colors.textInverse }]}>
          {(task.status || 'unknown').replace('-', ' ').toUpperCase()}
        </Text>
      </View>

      <Text style={[typography.h4, { color: colors.text, marginBottom: spacing.sm }]}>
        Description
      </Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
        {task.description || 'No description'}
      </Text>

      <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.xl }]}>
        Created: {new Date(task.createdAt).toLocaleString()}
        {'\n'}
        Updated: {new Date(task.updatedAt).toLocaleString()}
      </Text>

      <Button
        title="Edit Task"
        onPress={() => navigation.navigate('AddEditTask', { task })}
        disabled={!isOnline}
      />

      <Button
        title="Delete Task"
        onPress={handleDelete}
        variant="danger"
        loading={isDeleting}
        disabled={!isOnline}
        style={{
          marginTop: spacing.md,
         }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  priorityBadge: {},
  statusBadge: {},
});
