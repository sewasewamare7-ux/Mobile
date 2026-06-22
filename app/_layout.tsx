import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '@/contexts/AuthContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';

export default function RootLayout() {
  useFrameworkReady();

  return (
    <GestureHandlerRootView style={styles.container}>
      <AuthProvider>
        <NotificationProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="auth/login" />
            <Stack.Screen name="auth/register" />
            <Stack.Screen name="auth/kyc" />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="contributions/submit" />
            <Stack.Screen name="contributions/[id]" />
            <Stack.Screen name="groups/[id]" />
            <Stack.Screen name="groups/join-list" />
            <Stack.Screen name="draws/[id]" />
            <Stack.Screen name="witness/[id]" />
            <Stack.Screen name="admin/dashboard" />
            <Stack.Screen name="admin/verifications" />
            <Stack.Screen name="admin/verifications/[id]" />
            <Stack.Screen name="admin/groups" />
            <Stack.Screen name="admin/groups/[id]" />
            <Stack.Screen name="admin/draws" />
            <Stack.Screen name="admin/draws/[id]" />
            <Stack.Screen name="admin/rules" />
            <Stack.Screen name="admin/reports" />
            <Stack.Screen name="admin/audit" />
            <Stack.Screen name="settings/language" />
            <Stack.Screen name="settings/notifications" />
            <Stack.Screen name="profile/edit" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </NotificationProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
