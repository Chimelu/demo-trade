import { Tabs } from 'expo-router/tabs';

import { BottomTabBar } from '@/components/navigation/bottom-tab-bar';

/**
 * Add a screen by creating src/app/(tabs)/<name>.tsx (name must match TABS in
 * components/navigation/tab-config.ts) and declaring <Tabs.Screen name="<name>" /> below.
 * The tab bar starts routing to it automatically.
 */
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <BottomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="quotes" />
      <Tabs.Screen name="chart" />
      <Tabs.Screen name="trade" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
