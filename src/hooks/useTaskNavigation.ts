import { router } from 'expo-router';
import { useMemo } from 'react';

export interface TaskNavigation {
    openTask: (id: string) => void;
    openEditTask: (id: string) => void;
    openNewTask: () => void;
    openSettings: () => void;
    openSummary: () => void;
    goHome: () => void;
    goBack: () => void;
}

export function useTaskNavigation(): TaskNavigation {
    return useMemo<TaskNavigation>(
        () => ({
            openTask: (id) => router.push({ pathname: '/task/[id]', params: { id } }),
            openEditTask: (id) =>
                router.push({ pathname: '/task/edit/[id]', params: { id } }),
            openNewTask: () => router.push('/task/new'),
            openSettings: () => router.push('/settings'),
            openSummary: () => router.push('/summary'),
            goHome: () => router.replace('/'),
            goBack: () => router.back(),
        }),
        [],
    );
}
