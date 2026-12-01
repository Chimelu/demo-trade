import { Text, View } from 'react-native';

import { formatAmount } from '@/lib/format';

import type { AccountSnapshot } from '../use-live-account';

/** Balance / Equity / Margin block. Margin lines only appear while positions are open, like MT5. */
export function AccountSummary({ account }: { account: AccountSnapshot }) {
  const hasMargin = account.marginLevel !== null;

  const lines: [string, number][] = [
    ['Balance:', account.balance],
    ['Equity:', account.equity],
    ...(hasMargin ? ([['Margin:', account.margin]] as [string, number][]) : []),
    ['Free Margin:', account.freeMargin],
    ...(hasMargin ? ([['Margin Level (%):', account.marginLevel!]] as [string, number][]) : []),
  ];

  return (
    <View className="px-4">
      {lines.map(([label, value]) => (
        <View key={label} className="flex-row justify-between">
          <Text className="text-[15px] leading-[21px] text-label">{label}</Text>
          <Text className="text-[15px] leading-[21px] text-label">{formatAmount(value)}</Text>
        </View>
      ))}
    </View>
  );
}
