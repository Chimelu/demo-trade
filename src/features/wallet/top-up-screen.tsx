import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SheetHeader } from '@/components/ui/sheet-header';
import { Colors } from '@/constants/colors';
import { topUp, useAccountState, withdraw } from '@/features/trade/account-store';
import { useLiveAccount } from '@/features/trade/use-live-account';
import { formatAmount, parseNumberInput } from '@/lib/format';

const QUICK_AMOUNTS = [100, 500, 1_000, 5_000];
const MIN = 1;
const MAX = 1_000_000; // matches the backend limit

type Mode = 'deposit' | 'withdraw';

const COPY = {
  deposit: {
    title: 'Top Up Wallet',
    action: 'Top Up',
    sign: '+',
    note: 'Demo funds only. Nothing is charged to a bank or card; the amount is simply added to your demo balance.',
  },
  withdraw: {
    title: 'Withdraw',
    action: 'Withdraw',
    sign: '-',
    note: 'Demo funds only. Nothing is sent to a bank; the amount is simply taken off your demo balance. Money used as margin for open trades can’t be withdrawn.',
  },
} as const;

/** Demo wallet deposit / withdrawal: type a number, the server credits or debits it. No bank involved. */
export function TopUpScreen({ mode = 'deposit' }: { mode?: Mode }) {
  const copy = COPY[mode];
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { account } = useAccountState();
  // Withdrawable = balance minus margin held by open trades (what the server allows).
  const live = useLiveAccount();
  const available = account ? Math.max(0, live.balance - live.margin) : null;
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credited, setCredited] = useState<{ amount: number; balance: number } | null>(null);

  const amount = parseNumberInput(text);
  const validation =
    text === ''
      ? null
      : Number.isNaN(amount)
        ? 'Enter a valid number'
        : amount < MIN
          ? `Minimum is ${MIN}.00`
          : mode === 'deposit' && amount > MAX
            ? `Maximum is ${formatAmount(MAX, 0)}`
            : mode === 'withdraw' && available !== null && amount > available
              ? `You can withdraw up to ${formatAmount(available)}`
              : null;
  const canSubmit = text !== '' && !validation && !submitting;

  async function submit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = mode === 'deposit' ? await topUp(amount) : await withdraw(amount);
      setCredited({ amount, balance: res.balance });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (credited) {
    return (
      <View className="flex-1 bg-background px-6" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="flex-1 items-center justify-center">
          <Ionicons name="checkmark-circle" size={76} color={Colors.buy} />
          <Text className="mt-4 font-condensed text-[30px] text-label">
            {copy.sign}
            {formatAmount(credited.amount)} USD
          </Text>
          <Text className="mt-2 text-[16px] text-secondary">
            New balance {formatAmount(credited.balance)} USD
          </Text>
        </View>
        <PrimaryButton label="Done" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + 16 }}>
      <SheetHeader title={copy.title} onClose={() => router.back()} />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12 }}
      >
        <Text className="text-center text-[15px] text-secondary">
          Current balance {account ? `${formatAmount(account.balance)} ${account.currency}` : '—'}
        </Text>
        {mode === 'withdraw' && available !== null ? (
          <Text className="mt-1 text-center text-[15px] text-secondary">
            Available to withdraw {formatAmount(available)} {account?.currency}
          </Text>
        ) : null}

        <View className="mt-8 flex-row items-center justify-center">
          <Text className="font-condensed text-[44px] text-secondary">$</Text>
          <TextInput
            value={text}
            onChangeText={(t) => {
              setText(t);
              setError(null);
            }}
            placeholder="0.00"
            placeholderTextColor={Colors.chevron}
            keyboardType="decimal-pad"
            autoFocus
            maxLength={12}
            returnKeyType="done"
            onSubmitEditing={submit}
            accessibilityLabel={`${copy.action} amount`}
            className="ml-1 min-w-[120px] font-condensed text-[56px] text-label"
          />
        </View>
        <Text className="mt-1 min-h-[20px] text-center text-[14px] text-sell">
          {validation ?? error ?? ''}
        </Text>

        <View className="mt-6 flex-row flex-wrap justify-center gap-[10px]">
          {mode === 'withdraw' && available !== null && available >= MIN ? (
            <Pressable
              onPress={() => setText(String(Math.floor(available * 100) / 100))}
              className="rounded-full bg-card px-4 py-[9px] active:bg-elevated"
            >
              <Text className="text-[15px] font-medium text-label">Max</Text>
            </Pressable>
          ) : null}
          {QUICK_AMOUNTS.map((q) => (
            <Pressable
              key={q}
              onPress={() =>
                setText(String(Math.round(((Number.isNaN(amount) ? 0 : amount) + q) * 100) / 100))
              }
              className="rounded-full bg-card px-4 py-[9px] active:bg-elevated"
            >
              <Text className="text-[15px] font-medium text-label">+{formatAmount(q, 0)}</Text>
            </Pressable>
          ))}
        </View>

        <View className="mt-8 flex-row items-start gap-2 rounded-2xl bg-card px-4 py-3">
          <Ionicons name="information-circle-outline" size={20} color={Colors.secondary} />
          <Text className="flex-1 text-[14px] leading-[19px] text-secondary">{copy.note}</Text>
        </View>
      </ScrollView>

      <View className="px-5 pt-3">
        <PrimaryButton
          label={canSubmit ? `${copy.action} ${formatAmount(amount)} USD` : copy.action}
          onPress={submit}
          disabled={!canSubmit}
          loading={submitting}
        />
      </View>
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      className={`h-[54px] items-center justify-center rounded-full ${disabled ? 'bg-elevated' : 'bg-accent active:opacity-80'}`}
    >
      {loading ? (
        <ActivityIndicator color={Colors.label} />
      ) : (
        <Text className={`text-[17px] font-semibold ${disabled ? 'text-secondary' : 'text-label'}`}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
