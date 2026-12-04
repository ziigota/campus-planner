import { useMemo } from 'react';

import { useTasksQuery } from '../features/tasks/useTasksQuery';
import { countCompletedThisWeek, getGoalRatio } from '../utils/task';
import { useWeeklyGoal } from './useWeeklyGoal';

export interface WeeklyProgress {
    completed: number;
    goal: number;
    ratio: number;
}

export function useWeeklyProgress(): WeeklyProgress {
    const { data } = useTasksQuery('all');
    const { weeklyGoal } = useWeeklyGoal();

    const completed = useMemo(() => countCompletedThisWeek(data ?? []), [data]);

    return {
        completed,
        goal: weeklyGoal,
        ratio: getGoalRatio(completed, weeklyGoal),
    };
}
