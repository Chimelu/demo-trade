import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { GlassSurface } from './glass-surface';

export const GLASS_BUTTON_SIZE = 48;

type Props = { onPress?: () => void; accessibilityLabel: string; children: ReactNode };

/** Round liquid-glass icon button used in screen headers. */
export function GlassIconButton({ onPress, accessibilityLabel, children }: Props) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}>
      <GlassSurface style={styles.circle}>
        <View className="flex-1 items-center justify-center">{children}</View>
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: { width: GLASS_BUTTON_SIZE, height: GLASS_BUTTON_SIZE, borderRadius: GLASS_BUTTON_SIZE / 2 },
});
