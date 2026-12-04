import { TaskFilter } from '../../types/task';

export const taskKeys = {
    all: (userId: string) => ['tasks', userId] as const,
    list: (userId: string, status: TaskFilter) =>
        ['tasks', userId, { status }] as const,
    detail: (userId: string, id: string) => ['tasks', userId, id] as const,
};
