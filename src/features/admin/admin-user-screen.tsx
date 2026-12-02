import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { SYMBOLS } from '@/features/trade/trade-data';
import { formatAmount } from '@/lib/format';

import { loadUserDetail, useAdminState } from './admin-api';
import { ErrorText } from './components/form';

const priceText = (symbol: string, n: number) => n.toFixed(SYMBOLS[symbol]?.digits ?? 5);

/** One user: balance, active positions and trade history. Tap a row to edit it. */
export function AdminUserScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { detail } = useAdminState();
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadUserDetail(userId)
        .then(() => setError(null))
        .catch((e: Error) => setError(e.message));
    }, [userId]),
  );

  // Don't flash another user's data while this one loads.
  const data = detail?.user.id === userId ? detail : null;

  if (!data) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {error ? <ErrorText>{error}</ErrorText> : <ActivityIndicator color={Colors.secondary} />}
      </View>
    );
  }

  const { user, positions, history } = data;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      <Stack.Screen options={{ title: user.email }} />

      <View className="items-center py-6">
        <Text className="text-[14px] text-secondary">Balance</Text>
        <Text className="mt-1 font-condensed text-[34px] text-label">
          {formatAmount(user.balance)} {user.currency}
        </Text>
        <Text className="mt-1 text-[14px] text-secondary">{user.email}</Text>
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}

      <SectionHeader title={`Active positions (${positions.length})`} />
      {positions.length === 0 ? <Empty text="No open positions" /> : null}
      {positions.map((p) => (
        <Row
          key={p.id}
          title={p.symbol}
          tag={`${p.side} ${p.volume.toFixed(2)}`}
          side={p.side}
          detail={`Open ${priceText(p.symbol, p.openPrice)} · margin ${formatAmount(p.margin)}`}
          onPress={() => router.push({ pathname: '/admin/position/[id]', params: { id: p.id } })}
        />
      ))}

      <SectionHeader
        title={`Trade history (${history.length})`}
        action={{
          label: 'Add',
          onPress: () =>
            router.push({
              pathname: '/admin/history/[id]',
              params: { id: 'new', userId: user.id },
            }),
        }}
      />
      {history.length === 0 ? <Empty text="No closed trades" /> : null}
      {history.map((t) => (
        <Row
          key={t.id}
          title={t.symbol}
          tag={`${t.side} ${t.volume.toFixed(2)}`}
          side={t.side}
          detail={`${priceText(t.symbol, t.openPrice)} → ${priceText(t.symbol, t.closePrice)} · ${new Date(t.closedAt).toLocaleString()}`}
          value={t.profit}
          onPress={() =>
            router.push({ pathname: '/admin/history/[id]', params: { id: t.id, userId: user.id } })
          }
        />
      ))}
    </ScrollView>
  );
}

function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View className="mt-4 flex-row items-center justify-between bg-card px-4 py-2">
      <Text className="font-condensed text-[15px] text-label">{title}</Text>
      {action ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          hitSlop={8}
          className="flex-row items-center"
        >
          <Ionicons name="add-circle" size={20} color={Colors.accent} />
          <Text className="ml-1 text-[15px] font-medium text-accent">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Row({
  title,
  tag,
  side,
  detail,
  value,
  onPress,
}: {
  title: string;
  tag: string;
  side: 'buy' | 'sell';
  detail: string;
  value?: number;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center px-4 py-[7px] active:bg-white/5">
      <View className="flex-1 pr-2">
        <Text className="font-condensed text-[16px] text-label" numberOfLines={1}>
          {title}
          <Text className={side === 'buy' ? 'text-buy' : 'text-sell'}> {tag}</Text>
        </Text>
        <Text className="mt-[2px] text-[13px] text-muted" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      {value !== undefined ? (
        <Text className={`mr-2 font-condensed text-[16px] ${value < 0 ? 'text-sell' : 'text-buy'}`}>
          {formatAmount(value)}
        </Text>
      ) : null}
      <Ionicons name="create-outline" size={18} color={Colors.chevron} />
    </Pressable>
  );
}

const Empty = ({ text }: { text: string }) => (
  <Text className="px-4 py-3 text-[14px] text-secondary">{text}</Text>
);
