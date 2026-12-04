import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassIconButton } from '@/components/ui/glass-icon-button';
import { Colors } from '@/constants/colors';
import {
  removeSavedAccount,
  saveSession,
  useSession,
  type SessionUser,
} from '@/features/auth/session';
import { api } from '@/lib/api';
import { confirm } from '@/lib/confirm';
import { formatAmount } from '@/lib/format';

import { accountLine, accountName } from './account-display';

type Summary = { balance: number; currency: string };
/** undefined = loading, null = couldn't load (e.g. account deleted on the server). */
type Summaries = Record<string, Summary | null | undefined>;


/** MT5 "Accounts": every account signed in on this device. Tap one to switch to it. */
export function AccountsScreen() {
  const insets = useSafeAreaInsets();
  const { user, saved } = useSession();
  const [summaries, setSummaries] = useState<Summaries>({});

  // Current account first, then the rest in most-recent order.
  const accounts = user ? [user, ...saved.filter((a) => a.id !== user.id)] : saved;

  const savedKey = saved.map((a) => a.id).join(',');
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      for (const a of saved) {
        api<Summary>('/api/account', { headers: { 'X-User-Id': a.id } })
          .then((s) => !cancelled && setSummaries((prev) => ({ ...prev, [a.id]: s })))
          .catch(() => !cancelled && setSummaries((prev) => ({ ...prev, [a.id]: null })));
      }
      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [savedKey]),
  );

  async function switchTo(account: SessionUser) {
    if (account.id === user?.id) return;
    if (summaries[account.id] === null) {
      return notifyMissing(account);
    }
    await saveSession(account);
    router.back();
  }

  async function notifyMissing(account: SessionUser) {
    const ok = await confirm(
      'Account unavailable',
      `${account.email} couldn't be loaded. Remove it from this device?`,
      'Remove',
      true,
    );
    if (ok) await removeSavedAccount(account.id);
  }

  async function remove(account: SessionUser) {
    if (account.id === user?.id) return;
    const ok = await confirm(
      'Remove account?',
      `${account.email} will be removed from this device. You can add it again later.`,
      'Remove',
      true,
    );
    if (ok) await removeSavedAccount(account.id);
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-4 pb-3 pt-1.5">
        <GlassIconButton onPress={() => router.back()} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={26} color={Colors.label} />
        </GlassIconButton>
        <Text className="mx-2 flex-1 text-center text-[18px] font-semibold text-label">Accounts</Text>
        <GlassIconButton onPress={() => router.push('/add-account')} accessibilityLabel="Add account">
          <Ionicons name="add" size={30} color={Colors.label} />
        </GlassIconButton>
      </View>

      <ScrollView
        className="flex-1 bg-card"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {accounts.map((a) => (
          <AccountRow
            key={a.id}
            account={a}
            summary={summaries[a.id]}
            current={a.id === user?.id}
            onPress={() => switchTo(a)}
            onLongPress={() => remove(a)}
          />
        ))}
        <Text className="px-4 pt-4 text-center text-[13px] leading-[18px] text-secondary">
          Tap an account to switch to it. Press and hold to remove it from this device.
        </Text>
      </ScrollView>
    </View>
  );
}

type RowProps = {
  account: SessionUser;
  summary: Summary | null | undefined;
  current: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

function AccountRow({ account, summary, current, onPress, onLongPress }: RowProps) {
  const name = accountName(account);
  const balance =
    summary === undefined
      ? '…'
      : summary === null
        ? 'Unavailable'
        : `${formatAmount(summary.balance)} ${summary.currency}`;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={current ? `${account.email}, current account` : `Switch to ${account.email}`}
      className="flex-row items-center px-4 py-3 active:bg-white/5"
    >
      <View
        className={`h-12 w-12 items-center justify-center rounded-full ${account.broker === 'deriv' ? 'bg-sell' : 'bg-accent'}`}
      >
        <Text className="text-[20px] font-semibold text-white">{name.charAt(0).toUpperCase()}</Text>
      </View>

      <View className="ml-4 flex-1">
        <View className="flex-row items-center">
          <Text
            className={`flex-1 text-[18px] ${current ? 'font-semibold text-accent' : 'text-label'}`}
            numberOfLines={1}
          >
            {name}
          </Text>
          {/* <View className="ml-2 rounded-full border border-[#34C759]/60 px-2 py-[1px]">
            <Text className="text-[13px] font-medium text-[#34C759]">Demo</Text>
          </View> */}
        </View>
        <Text className="mt-0.5 text-[15px] text-secondary" numberOfLines={1}>
          {accountLine(account)}
        </Text>
        <Text className="text-[15px] text-secondary" numberOfLines={1}>
          {balance}, Hedge
        </Text>
      </View>

      {current ? <Ionicons name="checkmark" size={22} color={Colors.accent} style={{ marginLeft: 8 }} /> : null}
    </Pressable>
  );
}
