import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { GlassSurface } from '@/components/ui/glass-surface';
import { Icon } from '@/components/ui/icon';
import { Colors } from '@/constants/colors';

import { TABS } from './tab-config';

export const TAB_BAR_HEIGHT = 64;

/** Floating pill tab bar (iOS 26 style). Renders every tab in TABS; only routes that exist navigate. */
export function BottomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const focusedName = state.routes[state.index]?.name;

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 px-[22px]"
      style={{ bottom: Math.max(insets.bottom - 16, 12) }}>
      <GlassSurface style={styles.surface}>
        <View className="flex-1 flex-row items-center px-1">
          {TABS.map((tab) => {
            const route = state.routes.find((r) => r.name === tab.name);
            const focused = tab.name === focusedName;
            const color = focused ? Colors.accent : Colors.label;

            const onPress = () => {
              if (!route) return; // screen not built yet
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };

            return (
              <Pressable
                key={tab.name}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused, disabled: !route }}
                accessibilityLabel={tab.label}
                className={`h-[56px] flex-1 items-center justify-center rounded-full ${
                  focused ? 'bg-white/15' : ''
                }`}>
                <View>
                  <Icon icon={tab.icon} size={25} color={color} />
                  {tab.badge ? <Badge count={tab.badge} className="absolute -right-3 -top-1.5" /> : null}
                </View>
                <Text className="mt-0.5 text-[11px] font-medium" style={{ color }}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  surface: { height: TAB_BAR_HEIGHT, borderRadius: TAB_BAR_HEIGHT / 2 },
});
