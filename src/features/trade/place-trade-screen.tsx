import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SheetHeader } from '@/components/ui/sheet-header';
import { useBroker } from '@/features/auth/session';
import { Colors } from '@/constants/colors';
import { formatAmount, parseNumberInput } from '@/lib/format';

import { placeTrade, useAccountState } from './account-store';
import { getPrice, isLivePrice, usePrices } from './price-store';
import { ACCOUNT, SYMBOLS, USD_RATES, symbolsFor } from './trade-data';
import { useLiveAccount } from './use-live-account';

const MIN_VOLUME = 0.01;
const MAX_VOLUME = 100; // matches the backend limit
const VOLUME_STEP = 0.01;
const QUICK_VOLUMES = [0.01, 0.1, 0.5, 1];

type Side = 'buy' | 'sell';

/** MT5-style market order: pick symbol, type volume, tap Sell or Buy. */
export function PlaceTradeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ symbol?: string }>();
  const prices = usePrices();
  const account = useLiveAccount();

  const tradable = symbolsFor(useBroker());
  const [symbol, setSymbol] = useState(
    params.symbol && tradable.includes(params.symbol) ? params.symbol : tradable[0],
  );
  const [volumeText, setVolumeText] = useState('0.01');
  const [pending, setPending] = useState<Side | null>(null);
  const [error, setError] = useState<string | null>(null);

  const spec = SYMBOLS[symbol];
  const price = prices[symbol];
  const priceReady = isLivePrice(symbol);
  const volume = parseNumberInput(volumeText);
  const volumeError = Number.isNaN(volume)
    ? 'Enter a valid volume'
    : volume < MIN_VOLUME || volume > MAX_VOLUME
      ? `Volume must be ${MIN_VOLUME}–${MAX_VOLUME} lots`
      : null;

  const leverage = useAccountState().account?.leverage ?? ACCOUNT.leverage;
  const margin = volumeError
    ? null
    : (volume * spec.contractSize * price) / USD_RATES[spec.quote] / leverage;
  const notEnoughMoney =
    margin !== null && account.status === 'ready' && margin > account.freeMargin;
  const canTrade =
    !volumeError && !notEnoughMoney && priceReady && account.status === 'ready' && pending === null;

  function stepVolume(delta: number) {
    const base = Number.isNaN(volume) ? MIN_VOLUME : volume;
    const next = Math.min(MAX_VOLUME, Math.max(MIN_VOLUME, Math.round((base + delta) * 100) / 100));
    setVolumeText(next.toFixed(2));
    setError(null);
  }

  async function submit(side: Side) {
    if (!canTrade) return;
    setPending(side);
    setError(null);
    try {
      await placeTrade({
        symbol,
        side,
        volume: Math.round(volume * 100) / 100,
        price: getPrice(symbol),
      });
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setPending(null);
    }
  }

  const message =
    error ??
    volumeError ??
    (notEnoughMoney
      ? 'Not enough free margin. Top up your wallet or lower the volume.'
      : account.error);

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: insets.bottom + 16 }}>
      <SheetHeader title="New Order" onClose={() => router.back()} />

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 8 }}>
        {/* Symbol picker */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {tradable.map((s) => {
            const active = s === symbol;
            return (
              <Pressable
                key={s}
                onPress={() => {
                  setSymbol(s);
                  setError(null);
                }}
                accessibilityState={{ selected: active }}
                className={`rounded-full px-4 py-[9px] ${active ? 'bg-accent' : 'bg-card active:bg-elevated'}`}
              >
                <Text className="font-condensed text-[16px] text-label">{s}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Live price */}
        <View className="mt-7 items-center">
          <Text className="text-[14px] text-secondary">Market price</Text>
          <Text
            className={`mt-1 font-condensed text-[44px] ${priceReady ? 'text-label' : 'text-secondary'}`}
          >
            {priceReady ? price.toFixed(spec.digits) : 'Waiting for price…'}
          </Text>
        </View>

        {/* Volume */}
        <Text className="mt-6 px-4 pb-2 text-[14px] text-secondary">Volume (lots)</Text>
        <View className="mx-4 flex-row items-center rounded-2xl bg-card">
          <StepButton
            label="−"
            onPress={() => stepVolume(-VOLUME_STEP)}
            accessibilityLabel="Decrease volume"
          />
          <TextInput
            value={volumeText}
            onChangeText={(t) => {
              setVolumeText(t);
              setError(null);
            }}
            keyboardType="decimal-pad"
            selectTextOnFocus
            maxLength={6}
            accessibilityLabel="Volume in lots"
            className="flex-1 py-3 text-center font-condensed text-[30px] text-label"
          />
          <StepButton
            label="+"
            onPress={() => stepVolume(VOLUME_STEP)}
            accessibilityLabel="Increase volume"
          />
        </View>
        <View className="mt-3 flex-row gap-2 px-4">
          {QUICK_VOLUMES.map((v) => (
            <Pressable
              key={v}
              onPress={() => {
                setVolumeText(v.toFixed(2));
                setError(null);
              }}
              className="flex-1 items-center rounded-full bg-card py-2 active:bg-elevated"
            >
              <Text className="text-[15px] text-label">{v.toFixed(2)}</Text>
            </Pressable>
          ))}
        </View>

        {/* Figures */}
        <View className="mx-4 mt-6 rounded-2xl bg-card px-4 py-2">
          <InfoRow
            label="Required margin"
            value={margin === null ? '—' : `${formatAmount(margin)} USD`}
          />
          <InfoRow
            label="Free margin"
            value={account.status === 'ready' ? `${formatAmount(account.freeMargin)} USD` : '—'}
          />
          <InfoRow
            label="Balance"
            value={account.status === 'ready' ? `${formatAmount(account.balance)} USD` : '—'}
            last
          />
        </View>

        <Text className="mx-4 mt-3 min-h-[20px] text-center text-[14px] text-sell">
          {message ?? ''}
        </Text>
        {notEnoughMoney ? (
          <Pressable onPress={() => router.push('/top-up')} className="items-center py-1">
            <Text className="text-[15px] font-medium text-accent">Top up wallet</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Sell / Buy */}
      <View className="flex-row gap-3 px-4 pt-3">
        <SideButton
          side="sell"
          disabled={!canTrade}
          loading={pending === 'sell'}
          onPress={() => submit('sell')}
        />
        <SideButton
          side="buy"
          disabled={!canTrade}
          loading={pending === 'buy'}
          onPress={() => submit('buy')}
        />
      </View>
    </View>
  );
}

function StepButton({
  label,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className="h-[58px] w-[58px] items-center justify-center active:opacity-60"
    >
      <Text className="text-[28px] text-accent">{label}</Text>
    </Pressable>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View
      className={`flex-row justify-between py-[9px] ${last ? '' : 'border-b-[0.5px] border-separator'}`}
    >
      <Text className="text-[15px] text-secondary">{label}</Text>
      <Text className="text-[15px] text-label">{value}</Text>
    </View>
  );
}

function SideButton({
  side,
  disabled,
  loading,
  onPress,
}: {
  side: Side;
  disabled: boolean;
  loading: boolean;
  onPress: () => void;
}) {
  const bg = side === 'buy' ? 'bg-buy' : 'bg-sell';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      className={`h-[58px] flex-1 items-center justify-center rounded-full ${bg} ${disabled && !loading ? 'opacity-40' : 'active:opacity-80'}`}
    >
      {loading ? (
        <ActivityIndicator color={Colors.label} />
      ) : (
        <>
          <Text className="text-[17px] font-semibold text-label">
            {side === 'buy' ? 'Buy' : 'Sell'}
          </Text>
          <Text className="text-[12px] text-white/80">by Market</Text>
        </>
      )}
    </Pressable>
  );
}
