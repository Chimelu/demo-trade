import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { Colors } from '@/constants/colors';

function Crosshair({ size = 26 }) {
  const s = { stroke: Colors.label, strokeWidth: 1.8, strokeLinecap: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1={12} y1={2} x2={12} y2={8.5} {...s} />
      <Line x1={12} y1={15.5} x2={12} y2={22} {...s} />
      <Line x1={2} y1={12} x2={8.5} y2={12} {...s} />
      <Line x1={15.5} y1={12} x2={22} y2={12} {...s} />
      <Circle cx={12} cy={12} r={0.9} fill={Colors.label} />
    </Svg>
  );
}

/** Two-tone ring (blue/red), the chart's one-click trading toggle. */
function OneClickGlyph({ size = 30 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3 A9 9 0 0 0 12 21" stroke="#2F7CF6" strokeWidth={3.4} strokeLinecap="round" />
      <Path d="M12 3 A9 9 0 0 1 12 21" stroke="#E8554A" strokeWidth={3.4} strokeLinecap="round" />
      <Circle cx={12} cy={12} r={3.2} fill="#2F7CF6" />
    </Svg>
  );
}

/** Blue panel with a red inset, the trade-panel toggle. */
function TradePanelGlyph({ size = 30 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={1.5} y={4} width={21} height={16} rx={3.5} fill="#2F7CF6" />
      <Rect x={6} y={8.5} width={12} height={7} rx={2} fill="#E8554A" />
      <Rect x={10.6} y={10.5} width={2.8} height={3} rx={0.6} fill="#FFFFFF" />
    </Svg>
  );
}

type Props = { timeframe: string; onPressTimeframe?: () => void };

/** MT5 chart toolbar: timeframe, crosshair / indicators / objects, one-click + trade panel. */
export function ChartHeader({ timeframe, onPressTimeframe }: Props) {
  return (
    <View className="h-[48px] flex-row items-center px-4">
      <Pressable onPress={onPressTimeframe} className="w-[70px]" accessibilityLabel="Timeframe">
        <Text className="font-condensed text-[20px] text-label">{timeframe}</Text>
      </Pressable>

      <View className="flex-1 flex-row items-center justify-center gap-[26px]">
        <Pressable accessibilityLabel="Crosshair">
          <Crosshair />
        </Pressable>
        <Pressable accessibilityLabel="Indicators">
          <MaterialCommunityIcons name="function-variant" size={25} color={Colors.label} />
        </Pressable>
        <Pressable accessibilityLabel="Objects">
          <MaterialCommunityIcons name="shape-outline" size={25} color={Colors.label} />
        </Pressable>
      </View>

      <View className="w-[70px] flex-row items-center justify-end gap-[14px]">
        <Pressable accessibilityLabel="One-click trading">
          <OneClickGlyph size={28} />
        </Pressable>
        <Pressable accessibilityLabel="Trade panel">
          <TradePanelGlyph size={28} />
        </Pressable>
      </View>
    </View>
  );
}
