import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SortGlyph } from '@/components/ui/custom-icons';
import { GLASS_BUTTON_SIZE, GlassIconButton } from '@/components/ui/glass-icon-button';
import { GlassSurface } from '@/components/ui/glass-surface';
import { Colors } from '@/constants/colors';

export type HistorySegment = 'positions' | 'orders' | 'deals';

const SEGMENTS: { key: HistorySegment; label: string }[] = [
  { key: 'positions', label: 'Positions' },
  { key: 'orders', label: 'Orders' },
  { key: 'deals', label: 'Deals' },
];

export const HISTORY_HEADER_HEIGHT = GLASS_BUTTON_SIZE;

type Props = {
  segment: HistorySegment;
  onChangeSegment: (s: HistorySegment) => void;
  onPressSort?: () => void;
  onPressPeriod?: () => void;
};

/** Floating glass header: sort button, Positions/Orders/Deals switch, period (clock) button. */
export function HistoryHeader({ segment, onChangeSegment, onPressSort, onPressPeriod }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-4"
      style={{ paddingTop: insets.top + 6 }}>
      <GlassIconButton onPress={onPressSort} accessibilityLabel="Sort">
        <SortGlyph size={22} color={Colors.label} />
      </GlassIconButton>

      <GlassSurface style={styles.pill}>
        <View className="flex-1 flex-row items-center px-1">
          {SEGMENTS.map((s) => {
            const active = s.key === segment;
            return (
              <Pressable
                key={s.key}
                onPress={() => onChangeSegment(s.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                className={`h-[40px] items-center justify-center rounded-full px-[14px] ${
                  active ? 'bg-white/15' : ''
                }`}>
                <Text className="text-[17px] text-label">{s.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </GlassSurface>

      <GlassIconButton onPress={onPressPeriod} accessibilityLabel="Period">
        <Ionicons name="time-outline" size={25} color={Colors.label} />
      </GlassIconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: HISTORY_HEADER_HEIGHT, borderRadius: HISTORY_HEADER_HEIGHT / 2 },
});
