import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';
import { Colors } from '@/constants/colors';
import { confirm, notify } from '@/lib/confirm';
import { formatAmount } from '@/lib/format';

import { closeTrade, refreshAccount } from './account-store';
import { AccountSummary } from './components/account-summary';
import { BalanceDialog } from './components/balance-dialog';
import { EmptyTrade } from './components/empty-trade';
import { PositionRow } from './components/position-row';
import { TradeHeader } from './components/trade-header';
import { getPrice } from './price-store';
import { SYMBOLS } from './trade-data';
import { useLiveAccount, type LivePosition } from './use-live-account';

export function TradeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const account = useLiveAccount();
  const [balanceDialogOpen, setBalanceDialogOpen] = useState(false);
  const hasPositions = account.positions.length > 0;

  // Pick up changes made elsewhere (e.g. an admin editing positions) when the tab is shown.
  useFocusEffect(
    useCallback(() => {
      void refreshAccount();
    }, []),
  );

  async function confirmClose(p: LivePosition) {
    const digits = SYMBOLS[p.symbol].digits;
    const ok = await confirm(
      `Close ${p.symbol} ${p.side} ${p.volume.toFixed(2)}?`,
      `Current P/L ${formatAmount(p.profit)} ${account.currency} at ${p.currentPrice.toFixed(digits)}`,
      'Close position',
      true,
    );
    if (!ok) return;
    try {
      await closeTrade(p.id, getPrice(p.symbol));
    } catch (e) {
      notify('Could not close', (e as Error).message);
    }
  }

  if (account.status === 'loading' || account.status === 'idle') {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={Colors.secondary} />
      </View>
    );
  }

  if (account.status === 'error') {
    return (
      <View className="flex-1 items-center justify-center bg-background px-8">
        <Text className="text-center text-[16px] leading-[22px] text-secondary">
          {account.error}
        </Text>
        <Pressable
          onPress={refreshAccount}
          className="mt-5 rounded-full bg-card px-6 py-3 active:bg-elevated"
        >
          <Text className="text-[16px] font-medium text-accent">Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TradeHeader
        currency={account.currency}
        profit={hasPositions ? account.profit : null}
        onPressBalance={() => setBalanceDialogOpen(true)}
        onPressAdd={() => setBalanceDialogOpen(true)}
      />

      {hasPositions ? (
        <ScrollView
          contentContainerStyle={{
            paddingTop: 6,
            paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24,
          }}
          showsVerticalScrollIndicator={false}
        >
          <AccountSummary account={account} />
          <View className="mb-1 mt-3 bg-card px-4 py-[5px]">
            <Text className="font-condensed text-[15px] text-label">Positions</Text>
          </View>
          {account.positions.map((p) => (
            <PositionRow key={p.id} position={p} onPress={() => confirmClose(p)} />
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

      <BalanceDialog
        visible={balanceDialogOpen}
        onClose={() => setBalanceDialogOpen(false)}
        onDeposit={() => router.push('/top-up')}
        onWithdrawal={() => router.push('/withdraw')}
      />
    </View>
  );
}
