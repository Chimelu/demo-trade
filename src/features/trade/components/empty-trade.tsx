import { View } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';

/** Big uptrend-arrow illustration shown when there are no open positions. */
export function EmptyTrade() {
  const s = {
    stroke: '#FFFFFF',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <View className="flex-1 items-center justify-center pb-24">
      <Svg width={128} height={128} viewBox="0 0 24 24" fill="none">
        <Polyline points="2.5,14.5 8.3,9.6 10.2,11.6 17.8,4.6" {...s} />
        <Polyline points="13.6,4.2 18.2,4.2 18.2,8.8" {...s} />
        <Line x1={4.5} y1={18.6} x2={8.6} y2={15} {...s} />
        <Line x1={9.6} y1={18.6} x2={13.6} y2={15} {...s} />
      </Svg>
    </View>
  );
}
