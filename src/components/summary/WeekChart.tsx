import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import { progressTimingConfig } from '../../theme/animation';
import { radius, spacing } from '../../theme/spacing';
import { WEEK_DAY_LABELS } from '../../utils/summary';

const BAR_MAX_HEIGHT = 110;
const BAR_MIN_HEIGHT = 4;

interface WeekBarProps {
    label: string;
    count: number;
    ratio: number;
    isToday: boolean;
}

function WeekBar({ label, count, ratio, isToday }: WeekBarProps) {
    const { colors } = useTheme();
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withTiming(ratio, progressTimingConfig);
    }, [ratio, progress]);

    const barStyle = useAnimatedStyle(() => ({
        height: BAR_MIN_HEIGHT + progress.value * (BAR_MAX_HEIGHT - BAR_MIN_HEIGHT),
    }));

    return (
        <View style={styles.column}>
            <Text style={[styles.count, { color: colors.secondaryText }]}>
                {count > 0 ? count : ''}
            </Text>
            <View style={styles.track}>
                <Animated.View
                    style={[
                        styles.bar,
                        { backgroundColor: count > 0 ? colors.accent : colors.inputBorder },
                        barStyle,
                    ]}
                />
            </View>
            <Text
                style={[
                    styles.label,
                    { color: isToday ? colors.accent : colors.secondaryText },
                    isToday && styles.today,
                ]}
            >
                {label}
            </Text>
        </View>
    );
}

interface WeekChartProps {
    perDay: readonly number[];
    todayIndex: number;
}

export default function WeekChart({ perDay, todayIndex }: WeekChartProps) {
    const { colors } = useTheme();
    const max = Math.max(1, ...perDay);

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
        >
            <Text style={[styles.title, { color: colors.text }]}>
                Выполнено по дням
            </Text>
            <View style={styles.chart}>
                {WEEK_DAY_LABELS.map((label, index) => (
                    <WeekBar
                        key={label}
                        label={label}
                        count={perDay[index] ?? 0}
                        ratio={(perDay[index] ?? 0) / max}
                        isToday={index === todayIndex}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        borderWidth: 1,
        padding: spacing.md,
        marginBottom: spacing.md,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: spacing.md,
    },
    chart: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    column: {
        flex: 1,
        alignItems: 'center',
    },
    track: {
        height: BAR_MAX_HEIGHT,
        justifyContent: 'flex-end',
        alignSelf: 'stretch',
        alignItems: 'center',
    },
    bar: {
        width: '70%',
        borderRadius: radius.sm,
    },
    count: {
        fontSize: 12,
        height: 16,
    },
    label: {
        fontSize: 12,
        marginTop: spacing.xs + 2,
    },
    today: {
        fontWeight: '700',
    },
});
