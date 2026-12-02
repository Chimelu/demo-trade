import { Stack } from 'expo-router';

import { Colors } from '@/constants/colors';

/** Admin area: native headers, edit forms slide up as modals. */
export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.accent,
        headerTitleStyle: { color: Colors.label },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Admin' }} />
      <Stack.Screen name="[userId]" options={{ title: 'User' }} />
      <Stack.Screen
        name="position/[id]"
        options={{ title: 'Edit Position', presentation: 'modal' }}
      />
      <Stack.Screen
        name="history/[id]"
        options={{ title: 'Trade History', presentation: 'modal' }}
      />
    </Stack>
  );
}
