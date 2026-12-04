import { StyleSheet, Text, View } from 'react-native';

import {
    MAX_SUBJECT_LENGTH,
    MAX_TITLE_LENGTH,
    PRIORITY_OPTIONS,
} from '../../constants/task';
import { useTheme } from '../../context/ThemeContext';
import { useTaskForm } from '../../hooks/useTaskForm';
import { radius, spacing } from '../../theme/spacing';
import { CreateTaskInput, Task } from '../../types/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import DateField from '../ui/DateField';
import SegmentedControl from '../ui/SegmentedControl';

interface TaskFormProps {
    initialValues?: Task;
    submitLabel: string;
    enableDraft?: boolean;
    isSubmitting?: boolean;
    submittingLabel?: string;
    errorMessage?: string | null;
    onSubmit: (input: CreateTaskInput) => Promise<unknown>;
}
export default function TaskForm({
                                     initialValues,
                                     submitLabel,
                                     enableDraft = false,
                                     isSubmitting = false,
                                     submittingLabel = 'Сохранение…',
                                     errorMessage = null,
                                     onSubmit,
                                 }: TaskFormProps) {
    const { colors } = useTheme();
    const { values, errors, setField, submit } = useTaskForm({
        initialValues,
        enableDraft,
        onSubmit,
    });

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
        >
            <AppInput
                label="Название задачи"
                placeholder="Например, Утренняя пробежка"
                value={values.title}
                onChangeText={(text) => setField('title', text)}
                error={errors.title}
                maxLength={MAX_TITLE_LENGTH}
                editable={!isSubmitting}
            />

            <AppInput
                label="Упражнение"
                placeholder="Например, Бег"
                value={values.subject}
                onChangeText={(text) => setField('subject', text)}
                error={errors.subject}
                maxLength={MAX_SUBJECT_LENGTH}
                editable={!isSubmitting}
            />

            <DateField
                label="Срок выполнения (необязательно)"
                value={values.dueDate}
                onChange={(date) => setField('dueDate', date)}
                error={errors.dueDate}
            />

            <Text style={[styles.label, { color: colors.secondaryText }]}>
                Приоритет
            </Text>
            <SegmentedControl
                options={PRIORITY_OPTIONS}
                value={values.priority}
                onChange={(priority) => setField('priority', priority)}
                stretch
            />

            {errorMessage ? (
                <Text style={[styles.error, { color: colors.dangerText }]}>
                    {errorMessage}
                </Text>
            ) : null}

            <AppButton
                title={isSubmitting ? submittingLabel : submitLabel}
                onPress={submit}
                disabled={isSubmitting}
                style={styles.submit}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: radius.xl,
        padding: spacing.md,
        borderWidth: 1,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginTop: 2,
        marginBottom: spacing.sm,
    },
    error: {
        fontSize: 13,
        marginTop: spacing.md,
    },
    submit: {
        marginTop: spacing.md,
    },
});
