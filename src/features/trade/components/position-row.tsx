import { Pressable, Text, View } from 'react-native';

import { formatAmount } from '@/lib/format';

import { SYMBOLS } from '../trade-data';
import type { LivePosition } from '../use-live-account';

/** "CADJPYm sell 0.37 / 113.604 → 112.020" with live profit on the right. */
export function PositionRow({ position, onPress }: { position: LivePosition; onPress?: () => void }) {
  const { digits } = SYMBOLS[position.symbol];
  const sideTone = position.side === 'buy' ? 'text-buy' : 'text-sell';
  const profitTone = position.profit < 0 ? 'text-sell' : 'text-buy';

  return (
    <Pressable onPress={onPress} className="flex-row items-center px-4 py-[6px] active:bg-white/5">
      <View className="flex-1">
        <Text className="font-condensed text-[16px] leading-[20px] text-label" numberOfLines={1}>
          {position.symbol}
          <Text className={sideTone}>
            {' '}
            {position.side} {position.volume.toFixed(2)}
          </Text>
        </Text>
        <Text className="mt-[2px] text-[13.5px] leading-[18px] text-muted">
          {position.openPrice.toFixed(digits)} → {position.currentPrice.toFixed(digits)}
        </Text>
      </View>
      <Text className={`font-condensed text-[16px] ${profitTone}`}>{formatAmount(position.profit)}</Text>
    </Pressable>
  );
}
