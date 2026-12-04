import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { radius, spacing } from '../../theme/spacing';

interface StatTileProps {
    label: string;
    value: string;
    isWarning?: boolean;
}

export default function StatTile({ label, value, isWarning = false }: StatTileProps) {
    const { colors } = useTheme();

    return (
        <View
            style={[
                styles.tile,
                { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
        >
            <Text style={[styles.label, { color: colors.secondaryText }]}>{label}</Text>
            <Text
                numberOfLines={1}
                style={[styles.value, { color: isWarning ? colors.dangerText : colors.text }]}
            >
                {value}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    tile: {
        flexBasis: '47%',
        flexGrow: 1,
        borderRadius: radius.lg,
        borderWidth: 1,
        padding: spacing.md,
    },
    label: {
        fontSize: 12,
    },
    value: {
        fontSize: 22,
        fontWeight: '700',
        marginTop: spacing.xs,
    },
});
