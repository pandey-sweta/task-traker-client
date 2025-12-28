/**
 * TASK FILTER COMPONENT
 * Filter tasks by status and priority
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

interface TaskFilterProps {
  selectedStatus: string | null;
  selectedPriority: string | null;
  onStatusChange: (status: string | null) => void;
  onPriorityChange: (priority: string | null) => void;
}

export const TaskFilter: React.FC<TaskFilterProps> = ({
  selectedStatus,
  selectedPriority,
  onStatusChange,
  onPriorityChange,
}) => {
  const { colors, spacing, borderRadius, typography } = useTheme();

  const statuses = ['all', 'todo', 'in-progress', 'completed'];
  const priorities = ['all', 'low', 'medium', 'high'];

  const renderFilterButton = (
    value: string,
    selected: boolean,
    onPress: () => void
  ) => (
    <TouchableOpacity
      key={value}
      style={[
        styles.filterButton,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          borderRadius: borderRadius.md,
          marginRight: spacing.xs,
          borderWidth: 1,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
      onPress={onPress}>
      <Text
        style={[
          typography.bodySmall,
          { color: selected ? colors.textInverse : colors.text },
        ]}>
        {value.replace('-', ' ')}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[typography.label, { color: colors.text, marginBottom: spacing.xs }]}>
        Status
      </Text>
      <View style={styles.filterRow}>
        {statuses.map((status) =>
          renderFilterButton(
            status,
            status === 'all' ? !selectedStatus : selectedStatus === status,
            () => onStatusChange(status === 'all' ? null : status)
          )
        )}
      </View>

      <Text
        style={[
          typography.label,
          { color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
        ]}>
        Priority
      </Text>
      <View style={styles.filterRow}>
        {priorities.map((priority) =>
          renderFilterButton(
            priority,
            priority === 'all' ? !selectedPriority : selectedPriority === priority,
            () => onPriorityChange(priority === 'all' ? null : priority)
          )
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {},
});
