import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type Props = { style?: StyleProp<ViewStyle>; children?: ReactNode };

/**
 * iOS 26 liquid glass where available, translucent dark fallback elsewhere.
 * GlassView isn't NativeWind-aware, so size/shape it via `style`.
 */
export function GlassSurface({ style, children }: Props) {
  if (isLiquidGlassAvailable()) {
    return (
      <GlassView glassEffectStyle="regular" colorScheme="dark" style={[styles.base, style]}>
        {children}
      </GlassView>
    );
  }
  return <View style={[styles.base, styles.fallback, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  fallback: {
    backgroundColor: 'rgba(30,30,32,0.94)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
  },
});
