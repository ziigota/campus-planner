import TaskForm from '../../../src/components/task/TaskForm';
import Screen from '../../../src/components/ui/Screen';
import { getErrorMessage } from '../../../src/api/errors';
import { TASK_MESSAGES } from '../../../src/constants/task';
import { useCreateTask } from '../../../src/features/tasks/useTaskMutations';
import { useTaskNavigation } from '../../../src/hooks/useTaskNavigation';
import { CreateTaskInput } from '../../../src/types/task';

export default function NewTaskScreen() {
    const createMutation = useCreateTask();
    const navigate = useTaskNavigation();

    const handleSubmit = async (input: CreateTaskInput) => {
        await createMutation.mutateAsync(input);
        navigate.goBack();
    };

    return (
        <Screen scroll>
            <TaskForm
                submitLabel="Добавить"
                enableDraft
                isSubmitting={createMutation.isPending}
                errorMessage={
                    createMutation.isError
                        ? getErrorMessage(createMutation.error, TASK_MESSAGES.createFailed)
                        : null
                }
                onSubmit={handleSubmit}
            />
        </Screen>
    );
}
