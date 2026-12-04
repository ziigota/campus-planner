import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

export default function LoadingIndicator() {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={colors.accent} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: spacing.xl,
        alignItems: 'center',
    },
});
