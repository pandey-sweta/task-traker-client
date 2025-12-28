/**
 * ADD/EDIT TASK SCREEN
 * FEATURE #3: Cache invalidation after create/update
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import {
  useCreateTaskMutation,
  useUpdateTaskMutation,
  Task,
} from '../api/tasks.api';

export const AddEditTaskScreen = ({ route, navigation }: any) => {
  const { task } = route.params || {};
  const isEditing = !!task;

  const { colors, spacing, typography, borderRadius } = useTheme();

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    task?.priority || 'medium'
  );
  const [errors, setErrors] = useState({ title: '', description: '' });

  const [createTask, { isLoading: isCreating }] = useCreateTaskMutation();
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();

  const validate = () => {
    let valid = true;
    const newErrors = { title: '', description: '' };

    if (!title.trim()) {
      newErrors.title = 'Title is required';
      valid = false;
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      if (isEditing) {
        await updateTask({
          id: task.id,
          title,
          description,
          priority,
        }).unwrap();
        // Navigate back to TaskList (home screen) after successful update
        navigation.navigate('TaskList');
      } else {
        await createTask({ title, description, priority }).unwrap();
        // Go back for new task creation
        navigation.goBack();
      }
    } catch (err) {
      // Error handled by RTK Query
    }
  };

  const renderPriorityButton = (value: 'low' | 'medium' | 'high') => {
    const isSelected = priority === value;
    return (
      <TouchableOpacity
        key={value}
        style={[
          styles.priorityButton,
          {
            backgroundColor: isSelected ? colors.primary : colors.surface,
            borderWidth: 1,
            borderColor: isSelected ? colors.primary : colors.border,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: borderRadius.md,
            marginRight: spacing.sm,
          },
        ]}
        onPress={() => setPriority(value)}>
        <Text
          style={[
            typography.bodySmall,
            { color: isSelected ? colors.textInverse : colors.text },
          ]}>
          {value.toUpperCase()}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.lg }]}>
        {isEditing ? 'Edit Task' : 'Create New Task'}
      </Text>

      <Input
        value={title}
        onChangeText={setTitle}
        placeholder="Task title"
        error={errors.title}
      />

      <Input
        value={description}
        onChangeText={setDescription}
        placeholder="Task description"
        multiline
        numberOfLines={4}
        error={errors.description}
      />

      <Text style={[typography.label, { color: colors.text, marginBottom: spacing.sm }]}>
        Priority
      </Text>
      <View style={styles.priorityRow}>
        {renderPriorityButton('low')}
        {renderPriorityButton('medium')}
        {renderPriorityButton('high')}
      </View>

      <Button
        title={isEditing ? 'Update Task' : 'Create Task'}
        onPress={handleSubmit}
        loading={isCreating || isUpdating}
      />

      <Button title="Cancel" onPress={() => navigation.goBack()} variant="secondary" style={{ marginTop: spacing.md }}/>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  priorityRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  priorityButton: {},
});
