import { StyleSheet, View } from 'react-native';
import { ChartNoAxesColumn, CircleAlert } from 'lucide-react-native';

import { getErrorMessage } from '../../src/api/errors';
import TaskProgress from '../../src/components/task/TaskProgress';
import StatTile from '../../src/components/summary/StatTile';
import WeekChart from '../../src/components/summary/WeekChart';
import EmptyState from '../../src/components/ui/EmptyState';
import LoadingIndicator from '../../src/components/ui/LoadingIndicator';
import Screen from '../../src/components/ui/Screen';
import { TASK_MESSAGES } from '../../src/constants/task';
import { useActivitySummary } from '../../src/hooks/useActivitySummary';
import { useTaskNavigation } from '../../src/hooks/useTaskNavigation';
import { spacing } from '../../src/theme/spacing';

export default function SummaryScreen() {
    const { query, summary, hasNoTasks } = useActivitySummary();
    const navigate = useTaskNavigation();

    if (query.isPending) {
        return (
            <Screen>
                <LoadingIndicator />
            </Screen>
        );
    }

    if (!summary) {
        return (
            <Screen>
                <EmptyState
                    icon={CircleAlert}
                    title={TASK_MESSAGES.loadFailed}
                    description={getErrorMessage(query.error, 'Попробуйте ещё раз.')}
                    actionLabel="Повторить"
                    onAction={() => void query.refetch()}
                />
            </Screen>
        );
    }

    if (hasNoTasks) {
        return (
            <Screen>
                <EmptyState
                    icon={ChartNoAxesColumn}
                    title="Пока нет данных"
                    description="Добавьте и выполните первую тренировку, чтобы увидеть сводку."
                    actionLabel="Добавить тренировку"
                    onAction={navigate.openNewTask}
                />
            </Screen>
        );
    }

    return (
        <Screen scroll>
            <TaskProgress />
            <WeekChart perDay={summary.perDay} todayIndex={summary.todayIndex} />

            <View style={styles.tiles}>
                <StatTile label="Выполнено на неделе" value={String(summary.completedThisWeek)} />
                <StatTile label="Активных" value={String(summary.activeCount)} />
                <StatTile
                    label="Просрочено"
                    value={String(summary.overdueCount)}
                    isWarning={summary.overdueCount > 0}
                />
                <StatTile label="Чаще всего" value={summary.topExercise ?? '—'} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    tiles: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
});
