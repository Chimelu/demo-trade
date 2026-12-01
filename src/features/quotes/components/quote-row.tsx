import { Pressable, Text, View } from 'react-native';

import { SpreadGlyph } from '@/components/ui/custom-icons';
import { Colors } from '@/constants/colors';

import type { Quote } from '../quote-feed';
import type { WatchSymbol } from '../watchlist';
import { PriceText } from './price-text';
import { SymbolIcon } from './symbol-icon';

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

type Props = { item: WatchSymbol; quote?: Quote; onPress?: () => void };

export function QuoteRow({ item, quote, onPress }: Props) {
  const point = 10 ** -item.digits;
  const priceTone = quote?.dir === 'up' ? 'text-buy' : 'text-sell';

  const changePoints = quote ? Math.round((quote.bid - quote.open) / point) : 0;
  const changePct = quote && quote.open ? ((quote.bid - quote.open) / quote.open) * 100 : 0;
  const changeTone = changePoints < 0 ? 'text-sell' : 'text-buy';
  const spread = quote ? Math.round((quote.ask - quote.bid) / point) : 0;

  return (
    <Pressable onPress={onPress} className="flex-row items-center py-[6px] pl-3 pr-3 active:bg-white/5">
      <SymbolIcon icon={item.icon} />

      <View className="ml-[12px] flex-1">
        <Text className="text-[12.5px] leading-[16px] text-muted" numberOfLines={1}>
          <Text className={changeTone}>{quote ? `${changePct.toFixed(2)}%` : '—'}</Text>
          {quote ? ` ${changePoints > 0 ? '+' : ''}${changePoints}` : ''}
        </Text>
        <Text className="font-condensed text-[16px] leading-[19px] text-label" numberOfLines={1}>
          {item.symbol}
        </Text>
        <View className="flex-row items-center">
          <Text className="text-[12.5px] leading-[16px] text-muted">{quote ? clock(quote.time) : '--:--:--'}</Text>
          <View className="mx-[3px]">
            <SpreadGlyph size={11} color={Colors.muted} />
          </View>
          <Text className="text-[12.5px] leading-[16px] text-muted">{quote ? spread : ''}</Text>
        </View>
      </View>

      <PriceColumn price={quote?.bid} digits={item.digits} tone={priceTone} label="L" stat={quote?.low} />
      <PriceColumn price={quote?.ask} digits={item.digits} tone={priceTone} label="H" stat={quote?.high} />
    </Pressable>
  );
}

function PriceColumn(props: { price?: number; digits: number; tone: string; label: string; stat?: number }) {
  const { price, digits, tone, label, stat } = props;
  return (
    <View className="ml-1 w-[94px] items-end">
      {price !== undefined ? (
        <PriceText price={price} digits={digits} colorClass={tone} />
      ) : (
        <Text className="font-condensed text-[25px] text-muted">—</Text>
      )}
      <Text className="text-[12.5px] leading-[16px] text-muted">
        {label}: {stat !== undefined ? stat.toFixed(digits) : '—'}
      </Text>
    </View>
  );
}
