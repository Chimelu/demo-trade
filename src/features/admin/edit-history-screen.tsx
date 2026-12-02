import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SYMBOLS, USD_RATES } from '@/features/trade/trade-data';
import { confirm } from '@/lib/confirm';
import { formatAmount, parseNumberInput } from '@/lib/format';

import {
  addTrade,
  deleteTrade,
  updateTrade,
  useAdminState,
  type AdminTrade,
  type Side,
} from './admin-api';
import {
  Button,
  Card,
  ErrorText,
  FieldRow,
  FormSection,
  SideToggle,
  SwitchRow,
  SymbolPicker,
} from './components/form';

/** "2026-12-02 14:05" in local time <-> Date. */
const pad = (n: number) => String(n).padStart(2, '0');
const toLocalText = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
function parseLocalText(text: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Same P/L formula as the backend, to show what an empty Profit field will become. */
function impliedProfit(symbol: string, side: Side, volume: number, open: number, close: number) {
  const spec = SYMBOLS[symbol];
  const dir = side === 'buy' ? 1 : -1;
  return (
    Math.round(((close - open) * dir * volume * spec.contractSize * 100) / USD_RATES[spec.quote]) /
    100
  );
}

/** Admin: add a closed trade (id "new") or edit / delete an existing one. */
export function EditHistoryScreen() {
  const { id, userId } = useLocalSearchParams<{ id: string; userId: string }>();
  const trade = useAdminState().detail?.history.find((t) => t.id === id);

  if (id !== 'new' && !trade) return <ErrorText>This trade no longer exists.</ErrorText>;
  return <HistoryForm userId={userId} trade={trade} />;
}

function HistoryForm({ userId, trade }: { userId: string; trade?: AdminTrade }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isNew = !trade;
  const digits = (s: string) => SYMBOLS[s]?.digits ?? 5;
  const initialSymbol = trade?.symbol ?? Object.keys(SYMBOLS)[0];

  const [symbol, setSymbol] = useState(initialSymbol);
  const [side, setSide] = useState<Side>(trade?.side ?? 'buy');
  const [volume, setVolume] = useState(trade ? trade.volume.toFixed(2) : '0.10');
  const [openPrice, setOpenPrice] = useState(
    trade ? trade.openPrice.toFixed(digits(initialSymbol)) : '',
  );
  const [closePrice, setClosePrice] = useState(
    trade ? trade.closePrice.toFixed(digits(initialSymbol)) : '',
  );
  const [profit, setProfit] = useState(trade ? trade.profit.toFixed(2) : '');
  // Only send profit if the admin typed one; otherwise the server recalculates it when prices change.
  const [profitTouched, setProfitTouched] = useState(false);
  const [closedAt, setClosedAt] = useState(
    toLocalText(trade ? new Date(trade.closedAt) : new Date()),
  );
  const [adjustBalance, setAdjustBalance] = useState(true);
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const vol = parseNumberInput(volume);
  const open = parseNumberInput(openPrice);
  const close = parseNumberInput(closePrice);
  const profitTrimmed = profit.trim();
  const profitNum = profitTrimmed === '' ? null : Number(profitTrimmed.replace(',', '.'));
  const closedDate = parseLocalText(closedAt);

  const invalid =
    Number.isNaN(vol) || vol < 0.01 || vol > 100
      ? 'Volume must be 0.01–100'
      : Number.isNaN(open) || open <= 0
        ? 'Enter the open price'
        : Number.isNaN(close) || close <= 0
          ? 'Enter the close price'
          : profitNum !== null && !Number.isFinite(profitNum)
            ? 'Profit must be a number (or leave it empty)'
            : !closedDate
              ? 'Close time must look like 2026-12-02 14:05'
              : null;

  const autoProfit = invalid ? null : impliedProfit(symbol, side, vol, open, close);

  async function save() {
    if (invalid || !closedDate) return;
    setBusy('save');
    setError(null);
    const body = {
      symbol,
      side,
      volume: vol,
      openPrice: open,
      closePrice: close,
      profit: profitTouched ? (profitNum ?? undefined) : undefined,
      closedAt: closedDate.toISOString(),
      adjustBalance,
    };
    try {
      if (isNew) await addTrade(userId, body);
      else await updateTrade(trade.id, body);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  async function remove() {
    if (!trade) return;
    const ok = await confirm(
      'Delete this trade?',
      adjustBalance
        ? `Its profit (${formatAmount(trade.profit)}) will be taken back out of the balance.`
        : 'The balance will not change.',
      'Delete',
      true,
    );
    if (!ok) return;
    setBusy('delete');
    try {
      await deleteTrade(trade.id, adjustBalance);
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      <Stack.Screen options={{ title: isNew ? 'Add Trade' : 'Edit Trade' }} />

      <FormSection title="Symbol">
        <SymbolPicker value={symbol} onChange={setSymbol} />
      </FormSection>
      <FormSection title="Side">
        <SideToggle value={side} onChange={setSide} />
      </FormSection>
      <FormSection title="Details">
        <Card>
          <FieldRow label="Volume (lots)" value={volume} onChangeText={setVolume} />
          <FieldRow
            label="Open price"
            value={openPrice}
            onChangeText={setOpenPrice}
            placeholder="0.00"
          />
          <FieldRow
            label="Close price"
            value={closePrice}
            onChangeText={setClosePrice}
            placeholder="0.00"
          />
          <FieldRow
            label="Profit (USD)"
            value={profit}
            onChangeText={(t) => {
              setProfit(t);
              setProfitTouched(true);
            }}
            keyboardType="numbers-and-punctuation"
            placeholder={autoProfit === null ? 'Auto' : `Auto: ${formatAmount(autoProfit)}`}
          />
          <FieldRow
            label="Closed at"
            value={closedAt}
            onChangeText={setClosedAt}
            keyboardType="numbers-and-punctuation"
            placeholder="2026-12-02 14:05"
            last
          />
        </Card>
        <Text className="mx-4 mt-2 text-[13px] text-secondary">
          Leave Profit empty (or don’t touch it) to calculate it from the prices.
        </Text>
      </FormSection>

      <FormSection>
        <SwitchRow
          label="Adjust balance"
          hint={
            isNew
              ? 'Add this profit to the user’s balance'
              : 'Move the balance by the change in profit (or remove it on delete)'
          }
          value={adjustBalance}
          onChange={setAdjustBalance}
        />
      </FormSection>

      <ErrorText>{error ?? invalid}</ErrorText>
      <View className="gap-3">
        <Button
          label={isNew ? 'Add trade' : 'Save changes'}
          onPress={save}
          disabled={!!invalid}
          loading={busy === 'save'}
        />
        {!isNew ? (
          <Button label="Delete trade" tone="danger" onPress={remove} loading={busy === 'delete'} />
        ) : null}
      </View>
    </ScrollView>
  );
}
