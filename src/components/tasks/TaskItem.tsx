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
  const [toggleStatus] = useToggleTaskStatusMutation();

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
      case 'in_progress':
        return colors.statusInProgress;
      case 'todo':
        return colors.statusTodo;
    }
  };

  const handleToggleStatus = () => {
    // FEATURE #4: Optimistic update
    toggleStatus({ id: task.id, currentStatus: task.status });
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
        <TouchableOpacity onPress={handleToggleStatus}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: getStatusColor(),
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.xs,
                borderRadius: borderRadius.sm,
              },
            ]}>
            <Text style={[typography.caption, { color: colors.textInverse }]}>
              {task.status.replace('_', ' ')}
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
