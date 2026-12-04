import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { CardGlyph } from '@/components/ui/custom-icons';
import { GlassIconButton } from '@/components/ui/glass-icon-button';
import { Colors } from '@/constants/colors';
import { formatAmount } from '@/lib/format';

type Props = {
  currency: string;
  /** Floating P/L; when null (no open positions) the title is just the currency. */
  profit: number | null;
  onPressBalance?: () => void;
  onPressAdd?: () => void;
};

export function TradeHeader({ currency, profit, onPressBalance, onPressAdd }: Props) {
  const tone = profit === null ? 'text-label' : profit < 0 ? 'text-sell' : 'text-buy';

  return (
    <View className="flex-row items-center justify-between px-4 pb-2 pt-1.5">
      <GlassIconButton onPress={onPressBalance} accessibilityLabel="Balance">
        <CardGlyph size={26} color={Colors.secondary} />
      </GlassIconButton>

      <Text className={`mx-2 flex-1 text-center font-condensed text-[21px] ${tone}`} numberOfLines={1}>
        {profit === null ? currency : `${formatAmount(profit)} ${currency}`}
      </Text>

      <GlassIconButton onPress={onPressAdd} accessibilityLabel="Deposit or withdraw">
        <Ionicons name="add" size={30} color={Colors.label} />
      </GlassIconButton>
    </View>
  );
}
