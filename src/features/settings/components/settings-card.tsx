import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Rounded grouped-list container (iOS inset grouped style). */
export function SettingsCard({ children }: { children: ReactNode }) {
  return <View className="overflow-hidden rounded-[26px] bg-card">{children}</View>;
}
