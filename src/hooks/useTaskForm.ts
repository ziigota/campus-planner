import { useCallback, useRef, useState } from 'react';

import { CreateTaskInput, Task, TaskDraft } from '../types/task';
import {
    TaskFormErrors,
    taskToFormValues,
    validateTaskForm,
} from '../utils/taskForm';
import { useTaskDraft } from './useTaskDraft';

interface UseTaskFormOptions {
    initialValues?: Task;
    enableDraft?: boolean;
    onSubmit: (input: CreateTaskInput) => Promise<unknown>;
}

export function useTaskForm({
    initialValues,
    enableDraft = false,
    onSubmit,
}: UseTaskFormOptions) {
    const [values, setValues] = useState<TaskDraft>(() =>
        taskToFormValues(initialValues),
    );
    const [errors, setErrors] = useState<TaskFormErrors>({});
    const isSubmittingRef = useRef(false);

    const { discardDraft } = useTaskDraft({
        enabled: enableDraft && !initialValues,
        values,
        onRestore: setValues,
    });

    const setField = useCallback(
        <K extends keyof TaskDraft>(field: K, value: TaskDraft[K]) => {
            setValues((prev) => ({ ...prev, [field]: value }));
            setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
        },
        [],
    );

    const submit = async () => {
        if (isSubmittingRef.current) {
            return;
        }

        const result = validateTaskForm(values);
        setErrors(result.errors);

        if (!result.input) {
            return;
        }

        isSubmittingRef.current = true;
        try {
            await onSubmit(result.input);
            discardDraft();
        } catch {
        } finally {
            isSubmittingRef.current = false;
        }
    };

    return { values, errors, setField, submit };
}
