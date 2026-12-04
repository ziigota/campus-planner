import { useLocalSearchParams } from 'expo-router';

import { useTaskQuery } from '../features/tasks/useTaskQuery';
import { TaskRouteParams } from '../types/navigation';

export function useRouteTask() {
    const { id } = useLocalSearchParams<TaskRouteParams>();

    return useTaskQuery(id);
}
