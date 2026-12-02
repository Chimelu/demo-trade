import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SYMBOLS } from '@/features/trade/trade-data';
import { confirm } from '@/lib/confirm';
import { formatAmount, parseNumberInput } from '@/lib/format';

import { deletePosition, updatePosition, useAdminState, type AdminPosition } from './admin-api';
import {
  Button,
  Card,
  ErrorText,
  FieldRow,
  FormSection,
  SideToggle,
  SymbolPicker,
} from './components/form';

/** Admin: change an open position's symbol, side, volume or open price, or delete it. */
export function EditPositionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const position = useAdminState().detail?.positions.find((p) => p.id === id);

  if (!position) {
    return <ErrorText>This position no longer exists. It may have been closed.</ErrorText>;
  }
  return <PositionForm position={position} />;
}

function PositionForm({ position }: { position: AdminPosition }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const digits = (s: string) => SYMBOLS[s]?.digits ?? 5;

  const [symbol, setSymbol] = useState(position.symbol);
  const [side, setSide] = useState(position.side);
  const [volume, setVolume] = useState(position.volume.toFixed(2));
  const [openPrice, setOpenPrice] = useState(position.openPrice.toFixed(digits(position.symbol)));
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const vol = parseNumberInput(volume);
  const price = parseNumberInput(openPrice);
  const invalid =
    Number.isNaN(vol) || vol < 0.01 || vol > 100
      ? 'Volume must be 0.01–100'
      : Number.isNaN(price) || price <= 0
        ? 'Enter a valid open price'
        : null;

  async function save() {
    if (invalid) return;
    setBusy('save');
    setError(null);
    try {
      await updatePosition(position.id, { symbol, side, volume: vol, openPrice: price });
      router.back();
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  async function remove() {
    const ok = await confirm(
      'Delete position?',
      'It is removed without closing, so the balance does not change.',
      'Delete',
      true,
    );
    if (!ok) return;
    setBusy('delete');
    try {
      await deletePosition(position.id);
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
      <FormSection title="Symbol">
        <SymbolPicker value={symbol} onChange={setSymbol} />
      </FormSection>
      <FormSection title="Side">
        <SideToggle value={side} onChange={setSide} />
      </FormSection>
      <FormSection title="Details">
        <Card>
          <FieldRow label="Volume (lots)" value={volume} onChangeText={setVolume} />
          <FieldRow label="Open price" value={openPrice} onChangeText={setOpenPrice} last />
        </Card>
        <Text className="mx-4 mt-2 text-[13px] text-secondary">
          Current margin {formatAmount(position.margin)}. It is recalculated when you save.
        </Text>
      </FormSection>

      <ErrorText>{error ?? invalid}</ErrorText>
      <View className="gap-3">
        <Button
          label="Save changes"
          onPress={save}
          disabled={!!invalid}
          loading={busy === 'save'}
        />
        <Button
          label="Delete position"
          tone="danger"
          onPress={remove}
          loading={busy === 'delete'}
        />
      </View>
    </ScrollView>
  );
}
