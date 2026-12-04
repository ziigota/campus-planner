import TaskForm from '../../../../src/components/task/TaskForm';
import TaskQueryFallback from '../../../../src/components/task/TaskQueryFallback';
import Screen from '../../../../src/components/ui/Screen';
import { getErrorMessage } from '../../../../src/api/errors';
import { TASK_MESSAGES } from '../../../../src/constants/task';
import { useUpdateTask } from '../../../../src/features/tasks/useTaskMutations';
import { useRouteTask } from '../../../../src/hooks/useRouteTask';
import { useTaskNavigation } from '../../../../src/hooks/useTaskNavigation';
import { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
    const taskQuery = useRouteTask();
    const updateMutation = useUpdateTask();
    const navigate = useTaskNavigation();
    const task = taskQuery.data;

    if (!task) {
        return <TaskQueryFallback query={taskQuery} />;
    }

    const handleSubmit = async (input: CreateTaskInput) => {
        await updateMutation.mutateAsync({ id: task.id, input });
        navigate.goBack();
    };

    return (
        <Screen scroll>
            <TaskForm
                initialValues={task}
                submitLabel="Сохранить"
                isSubmitting={updateMutation.isPending}
                errorMessage={
                    updateMutation.isError
                        ? getErrorMessage(updateMutation.error, TASK_MESSAGES.updateFailed)
                        : null
                }
                onSubmit={handleSubmit}
            />
        </Screen>
    );
}
