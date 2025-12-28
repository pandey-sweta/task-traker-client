/**
 * TASK ITEM COMPONENT
 * Shows task with priority, status, and optimistic toggle
 * FEATURE #4: Optimistic updates on status toggle
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Task } from '../../api/tasks.api';
import { useToggleTaskStatusMutation } from '../../api/tasks.api';

interface TaskItemProps {
  task: Task;
  onPress: () => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onPress }) => {
  const { colors, spacing, borderRadius, typography } = useTheme();
  const [toggleStatus, { isLoading: isToggling, error: toggleError }] = useToggleTaskStatusMutation();

  // Log any toggle errors
  if (toggleError) {
    console.log('Toggle error:', toggleError);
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

  const handleToggleStatus = (e?: any) => {
    console.log('🔵 handleToggleStatus called!');

    if (e) {
      console.log('🔵 Stopping propagation');
      e.stopPropagation();
    }

    console.log('=== STATUS BADGE CLICKED ===');
    console.log(`Current status: ${task.status}`);
    console.log('Full task object:', task);

    // Backend uses _id instead of id
    const taskId = (task as any)._id || task.id;
    console.log('Task ID:', taskId);

    if (!taskId) {
      console.error('❌ No task ID found!');
      return;
    }

    console.log('🚀 Calling toggleStatus mutation...');

    // FEATURE #4: Optimistic update - cycles through todo → in-progress → completed
    toggleStatus({ id: taskId, currentStatus: task.status })
      .unwrap()
      .then(() => {
        console.log('✅ Status toggle SUCCESS');
      })
      .catch((error) => {
        console.log('❌ Status toggle FAILED:', error);
      });
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderRadius: borderRadius.lg,
          padding: spacing.md,
          marginBottom: spacing.sm,
          borderLeftWidth: 4,
          borderLeftColor: getPriorityColor(),
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <Text
          style={[
            typography.h4,
            {
              color: colors.text,
              flex: 1,
              textDecorationLine:
                task.status === 'completed' ? 'line-through' : 'none',
            },
          ]}>
          {task.title}
        </Text>
        <TouchableOpacity
          onPress={handleToggleStatus}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.6}
          style={{ marginLeft: 8 }}
        >
          <View
            style={[
              {
                backgroundColor: getStatusColor(),
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
                borderRadius: borderRadius.sm,
                minWidth: 60,
                alignItems: 'center',
              },
            ]}>
            <Text style={[typography.caption, { color: colors.textInverse }]}>
              {task.status.replace('-', ' ')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {task.description && (
        <Text
          style={[
            typography.bodySmall,
            { color: colors.textSecondary, marginTop: spacing.xs },
          ]}
          numberOfLines={2}>
          {task.description}
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {task.priority.toUpperCase()}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {new Date(task.createdAt).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
});
