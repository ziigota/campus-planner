import { useCallback, useMemo, useState } from 'react';

import { useTasksQuery } from '../features/tasks/useTasksQuery';
import { Task, TaskCounts, TaskFilter, TaskSortMode } from '../types/task';
import { countTasks, filterTasks, sortTasks } from '../utils/task';

export interface TaskListState {
    visibleTasks: Task[];
    counts: TaskCounts;
    filter: TaskFilter;
    setFilter: (filter: TaskFilter) => void;
    query: string;
    setQuery: (query: string) => void;
    sortMode: TaskSortMode;
    setSortMode: (mode: TaskSortMode) => void;
    hasActiveFilters: boolean;
    resetFilters: () => void;
    isLoading: boolean;
    loadError: Error | null;
    refreshError: Error | null;
    hasNoTasks: boolean;
    isRefreshing: boolean;
    refresh: () => Promise<void>;
}

export function useTaskList(): TaskListState {
    const [filter, setFilter] = useState<TaskFilter>('all');
    const [query, setQuery] = useState('');
    const [sortMode, setSortMode] = useState<TaskSortMode>('created');
    const [isRefreshing, setIsRefreshing] = useState(false);

    const listQuery = useTasksQuery(filter);

    const allQuery = useTasksQuery('all');

    const tasks = listQuery.data;

    const counts = useMemo(() => countTasks(allQuery.data ?? []), [allQuery.data]);

    const visibleTasks = useMemo(
        () => sortTasks(filterTasks(tasks ?? [], query), sortMode),
        [tasks, query, sortMode],
    );

    const resetFilters = useCallback(() => {
        setFilter('all');
        setQuery('');
    }, []);

    const { refetch: refetchList } = listQuery;
    const { refetch: refetchAll } = allQuery;

    const refresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            await refetchList();
            if (filter !== 'all') {
                await refetchAll();
            }
        } finally {
            setIsRefreshing(false);
        }
    }, [filter, refetchList, refetchAll]);

    const hasActiveFilters = filter !== 'all' || query.trim().length > 0;

    return {
        visibleTasks,
        counts,
        filter,
        setFilter,
        query,
        setQuery,
        sortMode,
        setSortMode,
        hasActiveFilters,
        resetFilters,
        isLoading: listQuery.isPending,
        loadError: tasks ? null : listQuery.error,
        refreshError: tasks ? listQuery.error : null,
        hasNoTasks: tasks?.length === 0 && !hasActiveFilters,
        isRefreshing,
        refresh,
    };
}
