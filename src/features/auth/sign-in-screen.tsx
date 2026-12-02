import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SheetHeader } from '@/components/ui/sheet-header';
import { Colors } from '@/constants/colors';
import { BROKER_LABELS, BROKERS, type Broker } from '@/features/trade/trade-data';
import { api } from '@/lib/api';

import { saveSession, type SessionUser } from './session';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email-only sign in: a new email creates a demo account with 10 000 USD. */
type Props = {
  /** 'add' = opened from Accounts while signed in: shows a close button and returns there after. */
  mode?: 'sign-in' | 'add';
};

export function SignInScreen({ mode = 'sign-in' }: Props) {
  const adding = mode === 'add';
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [broker, setBroker] = useState<Broker>('exness');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = EMAIL.test(email.trim());

  async function submit() {
    if (!valid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const { user } = await api<{ user: SessionUser }>('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), broker },
      });
      // Changing the session swaps the navigator to the app (Stack.Protected in _layout).
      await saveSession({ id: user.id, email: user.email, broker: user.broker });
      if (adding) router.back();
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-background"
      style={{ paddingTop: adding ? 0 : insets.top, paddingBottom: insets.bottom + 16 }}
    >
      {adding ? <SheetHeader title="Add Account" onClose={() => router.back()} /> : null}
      <View className="flex-1 justify-center px-6">
        <Text className="font-condensed text-[34px] text-label">
          {adding ? 'Add account' : 'Demo Trade'}
        </Text>
        <Text className="mt-2 text-[16px] leading-[22px] text-secondary">
          Pick the account type and enter your email. Each email can have one account of each type,
          and new accounts start with 10 000 USD. No password needed.
        </Text>

        <Text className="mt-8 pb-2 text-[14px] text-secondary">Account type</Text>
        <View className="flex-row rounded-full bg-card p-1">
          {BROKERS.map((b) => {
            const active = b === broker;
            return (
              <Pressable
                key={b}
                onPress={() => {
                  setBroker(b);
                  setError(null);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                className={`h-[42px] flex-1 items-center justify-center rounded-full ${active ? 'bg-accent' : 'active:bg-elevated'}`}
              >
                <Text className={`text-[16px] font-medium ${active ? 'text-label' : 'text-secondary'}`}>
                  {BROKER_LABELS[b]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setError(null);
          }}
          placeholder="you@example.com"
          placeholderTextColor={Colors.chevron}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="go"
          onSubmitEditing={submit}
          accessibilityLabel="Email"
          className="mt-4 h-[54px] rounded-2xl bg-card px-4 text-[17px] text-label"
        />
        <Text className="mt-2 min-h-[20px] text-[14px] text-sell">{error ?? ''}</Text>
      </View>

      <View className="px-6">
        <Pressable
          onPress={submit}
          disabled={!valid || submitting}
          accessibilityRole="button"
          className={`h-[54px] items-center justify-center rounded-full ${
            valid ? 'bg-accent active:opacity-80' : 'bg-elevated'
          }`}
        >
          {submitting ? (
            <ActivityIndicator color={Colors.label} />
          ) : (
            <Text
              className={`text-[17px] font-semibold ${valid ? 'text-label' : 'text-secondary'}`}
            >
              Continue
            </Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
