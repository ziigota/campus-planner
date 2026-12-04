import { TaskFilter, TaskPriority, TaskSortMode, TaskStatus } from '../types/task';

export interface LabeledOption<T extends string> {
    value: T;
    label: string;
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
    low: 'Низкая',
    medium: 'Средняя',
    high: 'Высокая',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
    active: 'Активна',
    completed: 'Выполнено',
};

export const PRIORITY_OPTIONS: readonly LabeledOption<TaskPriority>[] = [
    { value: 'low', label: PRIORITY_LABELS.low },
    { value: 'medium', label: PRIORITY_LABELS.medium },
    { value: 'high', label: PRIORITY_LABELS.high },
];

export const FILTER_OPTIONS: readonly LabeledOption<TaskFilter>[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Выполненные' },
];

export const SORT_OPTIONS: readonly LabeledOption<TaskSortMode>[] = [
    { value: 'created', label: 'По добавлению' },
    { value: 'priority', label: 'По приоритету' },
];

export const MAX_TITLE_LENGTH = 120;
export const MAX_SUBJECT_LENGTH = 80;

export const TASK_MESSAGES = {
    loadFailed: 'Не удалось загрузить тренировки',
    refreshFailed: 'Не удалось обновить список',
    detailsFailed: 'Не удалось загрузить тренировку',
    createFailed: 'Не удалось добавить тренировку.',
    updateFailed: 'Не удалось сохранить изменения.',
    deleteFailed: 'Не удалось удалить тренировку.',
    saving: 'Сохранение…',
    deleting: 'Удаление…',
} as const;
