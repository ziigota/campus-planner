import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import AppButton from './AppButton';

interface ErrorBannerProps {
    message: string;
    actionLabel?: string;
    onAction?: () => void;
}

export default function ErrorBanner({
    message,
    actionLabel = 'Повторить',
    onAction,
}: ErrorBannerProps) {
    const { colors } = useTheme();

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: colors.card, borderColor: colors.danger },
            ]}
        >
            <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
            {onAction ? (
                <AppButton
                    title={actionLabel}
                    size="sm"
                    variant="secondary"
                    onPress={onAction}
                />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: radius.md,
        borderWidth: 1,
        padding: spacing.md,
        marginBottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
    },
    message: {
        flex: 1,
        fontSize: 13,
    },
});
