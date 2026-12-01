import { Text, View } from 'react-native';

import { money, type HistorySummary as Summary } from '../history-data';

const LINES: { key: keyof Summary; label: string }[] = [
  { key: 'deposit', label: 'Deposit' },
  { key: 'withdrawal', label: 'Withdrawal' },
  { key: 'profit', label: 'Profit' },
  { key: 'swap', label: 'Swap' },
  { key: 'commission', label: 'Commission' },
  { key: 'balance', label: 'Balance' },
];

/** Totals block under the history list. */
export function HistorySummary({ summary }: { summary: Summary }) {
  return (
    <View className="mt-5 px-4">
      {LINES.map((line) => (
        <View key={line.key} className="flex-row justify-between">
          <Text className="text-[15px] leading-[21px] text-label">{line.label}</Text>
          <Text className="text-[15px] leading-[21px] text-label">{money(summary[line.key])}</Text>
        </View>
      ))}
    </View>
  );
}
