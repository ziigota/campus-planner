import type { UseQueryResult } from '@tanstack/react-query';
import { CircleAlert, SearchX } from 'lucide-react-native';

import { getErrorMessage, isNotFoundError } from '../../api/errors';
import { TASK_MESSAGES } from '../../constants/task';
import { useTaskNavigation } from '../../hooks/useTaskNavigation';
import { Task } from '../../types/task';
import EmptyState from '../ui/EmptyState';
import LoadingIndicator from '../ui/LoadingIndicator';
import Screen from '../ui/Screen';

export default function TaskQueryFallback({ query }: { query: UseQueryResult<Task> }) {
    const navigate = useTaskNavigation();

    if (query.isPending) {
        return (
            <Screen centered>
                <LoadingIndicator />
            </Screen>
        );
    }

    if (isNotFoundError(query.error)) {
        return (
            <Screen centered>
                <EmptyState
                    icon={SearchX}
                    title="Задача не найдена"
                    description="Возможно, она была удалена."
                    actionLabel="К списку задач"
                    onAction={navigate.goHome}
                />
            </Screen>
        );
    }

    return (
        <Screen centered>
            <EmptyState
                icon={CircleAlert}
                title={TASK_MESSAGES.detailsFailed}
                description={getErrorMessage(query.error, 'Попробуйте ещё раз.')}
                actionLabel="Повторить"
                onAction={() => void query.refetch()}
            />
        </Screen>
    );
}
