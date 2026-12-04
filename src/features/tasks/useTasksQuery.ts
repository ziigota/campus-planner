import { useQuery } from '@tanstack/react-query';

import { getTasks } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { Task, TaskFilter } from '../../types/task';
import { taskKeys } from './taskKeys';

export function useTasksQuery(filter: TaskFilter = 'all') {
    const { user, accessToken } = useAuth();

    return useQuery<Task[]>({
        queryKey: taskKeys.list(user?.id ?? '', filter),
        queryFn: () =>
            getTasks(accessToken ?? '', filter === 'all' ? {} : { status: filter }),
        enabled: Boolean(accessToken && user),
    });
}
