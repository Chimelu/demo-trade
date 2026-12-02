import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { SYMBOLS } from '@/features/trade/trade-data';

import type { Side } from '../admin-api';

/** Shared building blocks for the admin edit forms. */

export function FormSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="mt-5">
      {title ? (
        <Text className="mb-2 px-4 text-[13px] uppercase text-secondary">{title}</Text>
      ) : null}
      {children}
    </View>
  );
}

export function SymbolPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
    >
      {Object.keys(SYMBOLS).map((s) => (
        <Pressable
          key={s}
          onPress={() => onChange(s)}
          accessibilityState={{ selected: s === value }}
          className={`rounded-full px-4 py-[9px] ${s === value ? 'bg-accent' : 'bg-card active:bg-elevated'}`}
        >
          <Text className="font-condensed text-[16px] text-label">{s}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function SideToggle({ value, onChange }: { value: Side; onChange: (s: Side) => void }) {
  return (
    <View className="mx-4 flex-row rounded-full bg-card p-1">
      {(['buy', 'sell'] as const).map((s) => {
        const active = s === value;
        const bg = active ? (s === 'buy' ? 'bg-buy' : 'bg-sell') : '';
        return (
          <Pressable
            key={s}
            onPress={() => onChange(s)}
            accessibilityState={{ selected: active }}
            className={`h-10 flex-1 items-center justify-center rounded-full ${bg}`}
          >
            <Text
              className={`text-[16px] font-semibold ${active ? 'text-label' : 'text-secondary'}`}
            >
              {s === 'buy' ? 'Buy' : 'Sell'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Label on the left, input on the right, in a grouped card row. */
export function FieldRow({
  label,
  last,
  ...input
}: { label: string; last?: boolean } & TextInputProps) {
  return (
    <View
      className={`min-h-[48px] flex-row items-center px-4 ${last ? '' : 'border-b-[0.5px] border-separator'}`}
    >
      <Text className="w-[120px] text-[16px] text-label">{label}</Text>
      <TextInput
        placeholderTextColor={Colors.chevron}
        keyboardType="decimal-pad"
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel={label}
        className="flex-1 py-3 text-right text-[16px] text-label"
        {...input}
      />
    </View>
  );
}

export function SwitchRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="mx-4 flex-row items-center rounded-2xl bg-card px-4 py-3">
      <View className="flex-1 pr-3">
        <Text className="text-[16px] text-label">{label}</Text>
        {hint ? <Text className="mt-0.5 text-[13px] text-secondary">{hint}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View className="mx-4 rounded-2xl bg-card">{children}</View>;
}

export function Button({
  label,
  onPress,
  tone = 'primary',
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
}) {
  const bg = disabled
    ? 'bg-elevated'
    : tone === 'danger'
      ? 'bg-card active:bg-elevated'
      : 'bg-accent active:opacity-80';
  const text = disabled ? 'text-secondary' : tone === 'danger' ? 'text-danger' : 'text-label';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      className={`mx-4 h-[52px] items-center justify-center rounded-full ${bg}`}
    >
      {loading ? (
        <ActivityIndicator color={Colors.label} />
      ) : (
        <Text className={`text-[17px] font-semibold ${text}`}>{label}</Text>
      )}
    </Pressable>
  );
}

export function ErrorText({ children }: { children: string | null }) {
  return (
    <Text className="mx-4 mt-3 min-h-[20px] text-center text-[14px] text-sell">
      {children ?? ''}
    </Text>
  );
}
