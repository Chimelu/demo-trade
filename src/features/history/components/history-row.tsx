import { Pressable, Text, View } from 'react-native';

type Props = {
  title: string;
  /** Colored text after the title, e.g. "buy, out". */
  tag?: { text: string; tone: 'buy' | 'sell' | 'muted' };
  detail: string;
  time: string;
  /** Right-aligned amount on line 1; colored by sign. */
  value?: number;
  /** Right-aligned plain text on line 1 when there's no amount (e.g. order state). */
  status?: string;
  onPress?: () => void;
};

const TONE = { buy: 'text-buy', sell: 'text-sell', muted: 'text-muted' } as const;

/** Two-line MT5 history row. */
export function HistoryRow({ title, tag, detail, time, value, status, onPress }: Props) {
  return (
    <Pressable onPress={onPress} className="px-4 py-[6px] active:bg-white/5">
      <View className="flex-row items-center justify-between">
        <Text className="font-condensed text-[16px] leading-[20px] text-label" numberOfLines={1}>
          {title}
          {tag ? <Text className={TONE[tag.tone]}> {tag.text}</Text> : null}
        </Text>
        {value !== undefined ? (
          <Text className={`font-condensed text-[16px] ${value < 0 ? 'text-sell' : 'text-buy'}`}>
            {value.toFixed(2)}
          </Text>
        ) : status ? (
          <Text className="text-[13.5px] text-muted">{status}</Text>
        ) : null}
      </View>
      <View className="mt-[2px] flex-row items-center justify-between">
        <Text
          className="mr-3 flex-shrink text-[13.5px] leading-[18px] text-muted"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}>
          {detail}
        </Text>
        <Text className="text-[13.5px] leading-[18px] text-muted">{time}</Text>
      </View>
    </Pressable>
  );
}
