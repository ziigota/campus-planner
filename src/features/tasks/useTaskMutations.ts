import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createTask, deleteTask, updateTask } from '../../api/tasks';
import { useAuth } from '../../auth/AuthContext';
import { CreateTaskInput, Task, UpdateTaskInput } from '../../types/task';
import { taskKeys } from './taskKeys';

interface UpdateTaskVariables {
    id: string;
    input: UpdateTaskInput;
}

function useTaskSession() {
    const { user, accessToken } = useAuth();
    const queryClient = useQueryClient();

    const requireToken = (): string => {
        if (!accessToken) {
            throw new Error('Нет активной сессии');
        }
        return accessToken;
    };

    return { userId: user?.id ?? '', queryClient, requireToken };
}

export function useCreateTask() {
    const { userId, queryClient, requireToken } = useTaskSession();

    return useMutation<Task, Error, CreateTaskInput>({
        mutationFn: (input) => createTask(input, requireToken()),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: taskKeys.all(userId) }),
    });
}

export function useUpdateTask() {
    const { userId, queryClient, requireToken } = useTaskSession();

    return useMutation<Task, Error, UpdateTaskVariables>({
        mutationFn: ({ id, input }) => updateTask(id, input, requireToken()),
        onSuccess: (_task, { id }) =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: taskKeys.all(userId) }),
                queryClient.invalidateQueries({ queryKey: taskKeys.detail(userId, id) }),
            ]),
    });
}

export function useDeleteTask() {
    const { userId, queryClient, requireToken } = useTaskSession();

    return useMutation<void, Error, string>({
        mutationFn: (id) => deleteTask(id, requireToken()),
        onSuccess: (_result, id) =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: taskKeys.all(userId) }),
                queryClient.invalidateQueries({
                    queryKey: taskKeys.detail(userId, id),
                    refetchType: 'none',
                }),
            ]),
    });
}
