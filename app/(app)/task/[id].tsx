import { StyleSheet, Text, View } from 'react-native';

import TaskDetails from '../../../src/components/task/TaskDetails';
import TaskQueryFallback from '../../../src/components/task/TaskQueryFallback';
import AppButton from '../../../src/components/ui/AppButton';
import Screen from '../../../src/components/ui/Screen';
import { getErrorMessage } from '../../../src/api/errors';
import { TASK_MESSAGES } from '../../../src/constants/task';
import { useTheme } from '../../../src/context/ThemeContext';
import { useUpdateTask } from '../../../src/features/tasks/useTaskMutations';
import { useRouteTask } from '../../../src/hooks/useRouteTask';
import { useTaskNavigation } from '../../../src/hooks/useTaskNavigation';
import { spacing } from '../../../src/theme/spacing';

export default function TaskDetailsScreen() {
    const taskQuery = useRouteTask();
    const updateMutation = useUpdateTask();
    const navigate = useTaskNavigation();
    const { colors } = useTheme();
    const task = taskQuery.data;

    if (!task) {
        return <TaskQueryFallback query={taskQuery} />;
    }

    const isCompleted = task.status === 'completed';
    const toggleStatus = () =>
        updateMutation.mutate({
            id: task.id,
            input: { status: isCompleted ? 'active' : 'completed' },
        });

    return (
        <Screen scroll>
            <TaskDetails task={task} />

            {updateMutation.isError ? (
                <Text style={[styles.error, { color: colors.dangerText }]}>
                    {getErrorMessage(updateMutation.error, TASK_MESSAGES.updateFailed)}
                </Text>
            ) : null}

            <View style={styles.actions}>
                <AppButton
                    title={
                        updateMutation.isPending
                            ? TASK_MESSAGES.saving
                            : isCompleted
                              ? 'Вернуть в активные'
                              : 'Отметить выполненной'
                    }
                    disabled={updateMutation.isPending}
                    onPress={toggleStatus}
                />
                <AppButton
                    title="Редактировать"
                    variant="secondary"
                    disabled={updateMutation.isPending}
                    onPress={() => navigate.openEditTask(task.id)}
                />
                <AppButton title="Назад" variant="ghost" onPress={navigate.goBack} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    actions: {
        gap: spacing.sm + 2,
    },
    error: {
        fontSize: 13,
        marginBottom: spacing.md,
    },
});
