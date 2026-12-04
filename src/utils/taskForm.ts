import { MAX_SUBJECT_LENGTH, MAX_TITLE_LENGTH } from '../constants/task';
import { CreateTaskInput, Task, TaskDraft } from '../types/task';
import { isValidDateOnly } from './date';

export type TaskFormErrors = Partial<Record<keyof TaskDraft, string>>;

export interface TaskFormValidation {
    errors: TaskFormErrors;
    input: CreateTaskInput | null;
}

export function taskToFormValues(task?: Task): TaskDraft {
    if (!task) {
        return {
            title: '',
            subject: '',
            dueDate: '',
            priority: 'medium',
        };
    }

    return {
        title: task.title,
        subject: task.subject,
        dueDate: task.dueDate ?? '',
        priority: task.priority,
    };
}

export function validateTaskForm(values: TaskDraft): TaskFormValidation {
    const title = values.title.trim();
    const subject = values.subject.trim();
    const dueDate = values.dueDate.trim();

    const errors: TaskFormErrors = {};

    if (!title) {
        errors.title = 'Введите название задачи';
    } else if (title.length > MAX_TITLE_LENGTH) {
        errors.title = `Не длиннее ${MAX_TITLE_LENGTH} символов`;
    }

    if (!subject) {
        errors.subject = 'Введите упражнение';
    } else if (subject.length > MAX_SUBJECT_LENGTH) {
        errors.subject = `Не длиннее ${MAX_SUBJECT_LENGTH} символов`;
    }

    if (dueDate && !isValidDateOnly(dueDate)) {
        errors.dueDate = 'Укажите дату в формате ГГГГ-ММ-ДД';
    }

    if (Object.keys(errors).length > 0) {
        return { errors, input: null };
    }

    return {
        errors,
        input: {
            title,
            subject,
            priority: values.priority,
            dueDate: dueDate || null,
        },
    };
}
