import { Task } from '../types/task';
import { isInCurrentWeek } from './date';
import { isTaskOverdue } from './task';

export const WEEK_DAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

export interface WeekSummary {
    perDay: number[];
    completedThisWeek: number;
    activeCount: number;
    overdueCount: number;
    todayIndex: number;
    topExercise: string | null;
}

function getDayIndex(date: Date): number {
    return (date.getDay() + 6) % 7;
}

export function buildWeekSummary(
    tasks: readonly Task[],
    now: Date = new Date(),
): WeekSummary {
    const perDay: number[] = WEEK_DAY_LABELS.map(() => 0);
    const exerciseCounts = new Map<string, { name: string; count: number }>();
    let completedThisWeek = 0;

    for (const task of tasks) {
        if (task.status !== 'completed' || !isInCurrentWeek(task.updatedAt, now)) {
            continue;
        }

        perDay[getDayIndex(new Date(task.updatedAt))] += 1;
        completedThisWeek += 1;

        const name = task.subject.trim();
        const key = name.toLowerCase();
        const entry = exerciseCounts.get(key);
        exerciseCounts.set(key, { name: entry?.name ?? name, count: (entry?.count ?? 0) + 1 });
    }

    let topExercise: string | null = null;
    let topCount = 0;
    for (const { name, count } of exerciseCounts.values()) {
        if (count > topCount) {
            topExercise = name;
            topCount = count;
        }
    }

    return {
        perDay,
        completedThisWeek,
        activeCount: tasks.filter((task) => task.status === 'active').length,
        overdueCount: tasks.filter((task) => isTaskOverdue(task, now)).length,
        todayIndex: getDayIndex(now),
        topExercise,
    };
}
