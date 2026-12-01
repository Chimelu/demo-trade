import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';

import { AccountSummary } from './components/account-summary';
import { BalanceDialog } from './components/balance-dialog';
import { EmptyTrade } from './components/empty-trade';
import { PositionRow } from './components/position-row';
import { TradeHeader } from './components/trade-header';
import { useLiveAccount } from './use-live-account';

export function TradeScreen() {
  const insets = useSafeAreaInsets();
  const account = useLiveAccount();
  const [balanceDialogOpen, setBalanceDialogOpen] = useState(false);
  const hasPositions = account.positions.length > 0;

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TradeHeader
        currency={account.currency}
        profit={hasPositions ? account.profit : null}
        onPressNew={() => setBalanceDialogOpen(true)}
      />

      {hasPositions ? (
        <ScrollView
          contentContainerStyle={{ paddingTop: 6, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}
          showsVerticalScrollIndicator={false}>
          <AccountSummary account={account} />
          <View className="mb-1 mt-3 bg-card px-4 py-[5px]">
            <Text className="font-condensed text-[15px] text-label">Positions</Text>
          </View>
          {account.positions.map((p) => (
            <PositionRow key={p.id} position={p} />
          ))}
        </ScrollView>
      ) : (
        <>
          <View className="pt-1.5">
            <AccountSummary account={account} />
          </View>
          <EmptyTrade />
        </>
      )}

      <BalanceDialog visible={balanceDialogOpen} onClose={() => setBalanceDialogOpen(false)} />
    </View>
  );
}
