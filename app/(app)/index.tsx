import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
    Alert,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useNavigation } from 'expo-router';
import { CircleAlert, ClipboardList, SearchX } from 'lucide-react-native';
import Animated, {
    FadeInDown,
    FadeOutUp,
    LinearTransition,
} from 'react-native-reanimated';

import { getErrorMessage } from '../../src/api/errors';
import SwipeableTaskCard from '../../src/components/task/SwipeableTaskCard';
import TaskListHeader from '../../src/components/task/TaskListHeader';
import AppButton from '../../src/components/ui/AppButton';
import EmptyState from '../../src/components/ui/EmptyState';
import ErrorBanner from '../../src/components/ui/ErrorBanner';
import LoadingIndicator from '../../src/components/ui/LoadingIndicator';
import Screen from '../../src/components/ui/Screen';
import { TASK_MESSAGES } from '../../src/constants/task';
import {
    useCreateTask,
    useDeleteTask,
    useUpdateTask,
} from '../../src/features/tasks/useTaskMutations';
import { useTaskList } from '../../src/hooks/useTaskList';
import { useTheme } from '../../src/context/ThemeContext';
import { useTaskNavigation } from '../../src/hooks/useTaskNavigation';
import { duration } from '../../src/theme/animation';
import { spacing } from '../../src/theme/spacing';
import { Task } from '../../src/types/task';

const UNDO_TIMEOUT_MS = 5000;

export default function TaskListScreen() {
    const updateMutation = useUpdateTask();
    const deleteMutation = useDeleteTask();
    const createMutation = useCreateTask();
    const list = useTaskList();
    const { colors } = useTheme();
    const navigate = useTaskNavigation();
    const navigation = useNavigation();
    const [recentlyRemovedTask, setRecentlyRemovedTask] = useState<Task | null>(null);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <AppButton
                    title="Настройки"
                    variant="link"
                    size="sm"
                    onPress={navigate.openSettings}
                />
            ),
        });
    }, [navigation, navigate]);


    useEffect(() => {
        if (!recentlyRemovedTask) {
            return;
        }

        const timeoutId = setTimeout(() => {
            setRecentlyRemovedTask(null);
        }, UNDO_TIMEOUT_MS);

        return () => clearTimeout(timeoutId);
    }, [recentlyRemovedTask]);

    const showError = useCallback((error: unknown, fallback: string) => {
        Alert.alert('Ошибка', getErrorMessage(error, fallback));
    }, []);

    const { mutateAsync: updateTask } = updateMutation;
    const { mutateAsync: deleteTask } = deleteMutation;
    const { mutateAsync: createTask } = createMutation;

    const isMutating =
        updateMutation.isPending ||
        deleteMutation.isPending ||
        createMutation.isPending;

    const handleToggle = useCallback(
        async (task: Task) => {
            if (isMutating) {
                return;
            }

            try {
                await updateTask({
                    id: task.id,
                    input: {
                        status: task.status === 'completed' ? 'active' : 'completed',
                    },
                });
            } catch (error) {
                showError(error, TASK_MESSAGES.updateFailed);
            }
        },
        [isMutating, updateTask, showError],
    );

    const handleDelete = useCallback(
        async (id: string) => {
            if (isMutating) {
                return;
            }

            const task = list.visibleTasks.find((item) => item.id === id);

            try {
                await deleteTask(id);
                if (task) {
                    setRecentlyRemovedTask(task);
                }
            } catch (error) {
                showError(error, TASK_MESSAGES.deleteFailed);
            }
        },
        [isMutating, deleteTask, list.visibleTasks, showError],
    );

    // Сервер не умеет «восстанавливать» запись, поэтому отмена удаления создаёт её заново.
    const handleUndoDelete = useCallback(async () => {
        if (!recentlyRemovedTask || isMutating) {
            return;
        }

        const { title, subject, priority, status, dueDate } = recentlyRemovedTask;

        try {
            await createTask({ title, subject, priority, status, dueDate });
            setRecentlyRemovedTask(null);
        } catch (error) {
            showError(error, TASK_MESSAGES.createFailed);
        }
    }, [recentlyRemovedTask, isMutating, createTask, showError]);

    const getPendingLabel = (id: string): string | null => {
        if (updateMutation.isPending && updateMutation.variables?.id === id) {
            return TASK_MESSAGES.saving;
        }
        if (deleteMutation.isPending && deleteMutation.variables === id) {
            return TASK_MESSAGES.deleting;
        }
        return null;
    };

    const renderEmptyState = () => {
        if (list.isLoading) {
            return (
                <LoadingIndicator />
            );
        }

        if (list.loadError) {
            return (
                <EmptyState
                    icon={CircleAlert}
                    title={TASK_MESSAGES.loadFailed}
                    description={getErrorMessage(list.loadError, 'Попробуйте ещё раз.')}
                    actionLabel="Повторить"
                    onAction={() => void list.refresh()}
                />
            );
        }

        if (list.hasNoTasks) {
            return (
                <EmptyState
                    icon={ClipboardList}
                    title="Список пока пуст"
                    description="Добавьте первую тренировку."
                    actionLabel="Добавить тренировку"
                    onAction={navigate.openNewTask}
                />
            );
        }

        return (
            <EmptyState
                icon={SearchX}
                title="Ничего не найдено"
                description="Измените запрос или выберите другой фильтр."
                actionLabel="Сбросить поиск и фильтр"
                onAction={list.resetFilters}
            />
        );
    };

    return (
        <Screen padded={false}>
            <View style={styles.screenContainer}>
                <Animated.FlatList
                    data={list.visibleTasks}
                    keyExtractor={(item) => item.id}
                    itemLayoutAnimation={LinearTransition.duration(duration.normal)}
                    renderItem={({ item }) => (
                        <SwipeableTaskCard
                            task={item}
                            onPress={navigate.openTask}
                            onToggle={handleToggle}
                            onEdit={navigate.openEditTask}
                            onDelete={handleDelete}
                            pendingLabel={getPendingLabel(item.id)}
                        />
                    )}
                    ListHeaderComponent={
                        <View>
                            {list.refreshError ? (
                                <ErrorBanner
                                    message={TASK_MESSAGES.refreshFailed}
                                    onAction={() => void list.refresh()}
                                />
                            ) : null}
                            <TaskListHeader
                                counts={list.counts}
                                filter={list.filter}
                                onFilterChange={list.setFilter}
                                query={list.query}
                                onQueryChange={list.setQuery}
                                sortMode={list.sortMode}
                                onSortChange={list.setSortMode}
                                onAdd={navigate.openNewTask}
                                onOpenSummary={navigate.openSummary}
                            />
                        </View>
                    }
                    ListEmptyComponent={renderEmptyState}
                    refreshControl={
                        <RefreshControl
                            refreshing={list.isRefreshing}
                            onRefresh={() => void list.refresh()}
                            tintColor={colors.accent}
                            colors={[colors.accent]}
                        />
                    }
                    contentContainerStyle={styles.listContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    style={styles.list}
                />
                {recentlyRemovedTask ? (
                    <Animated.View
                        entering={FadeInDown.duration(duration.normal)}
                        exiting={FadeOutUp.duration(duration.normal)}
                        style={[styles.undoContainer, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
                    >
                        <Text style={[styles.undoText, { color: colors.text }]}>
                            Задача удалена
                        </Text>
                        <AppButton
                            title={createMutation.isPending ? TASK_MESSAGES.saving : 'Отменить'}
                            size="sm"
                            variant="secondary"
                            disabled={createMutation.isPending}
                            onPress={() => void handleUndoDelete()}
                        />
                    </Animated.View>
                ) : null}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screenContainer: {
        flex: 1,
    },
    list: {
        flex: 1,
    },
    listContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xl,
    },
    undoContainer: {
        minHeight: 54,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        marginBottom: spacing.md,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },
    undoText: {
        fontSize: 14,
        fontWeight: '600',
    },
});
