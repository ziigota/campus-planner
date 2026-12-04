import { useMemo } from 'react';

import { useTasksQuery } from '../features/tasks/useTasksQuery';
import { buildWeekSummary, WeekSummary } from '../utils/summary';

export function useActivitySummary() {
    const query = useTasksQuery('all');
    const tasks = query.data;

    const summary = useMemo<WeekSummary | null>(
        () => (tasks ? buildWeekSummary(tasks) : null),
        [tasks],
    );

    return { query, summary, hasNoTasks: tasks?.length === 0 };
}
