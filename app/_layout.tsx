import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { createQueryClient } from '../src/api/queryClient';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import Screen from '../src/components/ui/Screen';
import { GoalProvider } from '../src/context/GoalContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';

function RootNavigator() {
    const { colors, isLoading: isThemeLoading } = useTheme();
    const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

    if (isThemeLoading || isAuthLoading) {
        return (
            <Screen centered>
                <ActivityIndicator size="large" color={colors.accent} />
            </Screen>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={isAuthenticated}>
                <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Protected guard={!isAuthenticated}>
                <Stack.Screen name="(auth)" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    // Клиент создаётся один раз и не пересоздаётся при рендерах.
    const [queryClient] = useState(createQueryClient);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <QueryClientProvider client={queryClient}>
                    <ThemeProvider>
                        <AuthProvider>
                            <GoalProvider>
                                <RootNavigator />
                            </GoalProvider>
                        </AuthProvider>
                    </ThemeProvider>
                </QueryClientProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
