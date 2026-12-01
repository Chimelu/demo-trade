import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';
import { useQuotes } from '@/features/quotes/use-quotes';
import { WATCHLIST } from '@/features/quotes/watchlist';

import { generateCandles } from './candles';
import { CandleChart } from './components/candle-chart';
import { ChartHeader } from './components/chart-header';

const SYMBOL = WATCHLIST.find((s) => s.symbol === 'BTCUSDm')!;
const SYMBOLS = [SYMBOL]; // stable reference for useQuotes
const DESCRIPTION = 'Bitcoin vs US Dollar';

export function ChartScreen() {
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const quote = useQuotes(SYMBOLS)[SYMBOL.symbol];

  // History is fixed per session; only the newest candle follows live quotes.
  const history = useMemo(
    () => generateCandles({ count: 600, lastClose: SYMBOL.demo.bid, volatility: 0.0032, seed: 11 }),
    [],
  );
  const candles = useMemo(() => {
    if (!quote) return history;
    const last = history[history.length - 1];
    const c = quote.bid;
    return [...history.slice(0, -1), { ...last, c, h: Math.max(last.h, c), l: Math.min(last.l, c) }];
  }, [history, quote]);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <ChartHeader timeframe="H1" />

      <View
        className="flex-1 border-t border-[#3A3A3E]"
        style={{ marginBottom: TAB_BAR_HEIGHT + Math.max(insets.bottom - 16, 12) + 6 }}
        onLayout={(e) => setSize(e.nativeEvent.layout)}>
        <CandleChart candles={candles} digits={SYMBOL.digits} width={size.width} height={size.height} />

        <View className="absolute left-[6px] top-[6px]" pointerEvents="none">
          <Text className="font-condensed text-[15px] text-label">
            {SYMBOL.symbol} <Text className="text-[11px]">▼</Text> H1
          </Text>
          <Text className="text-[14px] text-[#C7C7CC]">{DESCRIPTION}</Text>
        </View>

        <Text className="absolute bottom-[28px] right-[16px] text-[16px] font-bold text-label">•••</Text>
      </View>
    </View>
  );
}
