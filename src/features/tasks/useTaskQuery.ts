import { useQuery } from '@tanstack/react-query';

import { getTaskById } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { Task } from '../../types/task';
import { taskKeys } from './taskKeys';

export function useTaskQuery(id: string | undefined) {
    const { user, accessToken } = useAuth();

    return useQuery<Task>({
        queryKey: taskKeys.detail(user?.id ?? '', id ?? ''),
        queryFn: () => getTaskById(id ?? '', accessToken ?? ''),
        enabled: Boolean(accessToken && user && id),
    });
}
