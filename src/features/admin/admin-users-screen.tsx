import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { formatAmount } from '@/lib/format';

import {
  listUsers,
  loadAdminKey,
  lockAdmin,
  unlockAdmin,
  useAdminState,
  type AdminUser,
} from './admin-api';
import { Button, ErrorText } from './components/form';

/** Admin home: asks for the admin key once, then lists every user. */
export function AdminUsersScreen() {
  const { key, keyLoaded } = useAdminState();

  useEffect(() => {
    void loadAdminKey();
  }, []);

  if (!keyLoaded)
    return (
      <Centered>
        <ActivityIndicator color={Colors.secondary} />
      </Centered>
    );
  return key ? <UsersList /> : <Unlock />;
}

function Unlock() {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!value.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await unlockAdmin(value.trim());
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <View className="flex-1 bg-background pt-8">
      <Text className="px-4 text-[15px] leading-[21px] text-secondary">
        Enter the admin key (ADMIN_KEY in the backend&apos;s .env). It stays on this device until
        you lock admin again.
      </Text>
      <TextInput
        value={value}
        onChangeText={(t) => {
          setValue(t);
          setError(null);
        }}
        placeholder="Admin key"
        placeholderTextColor={Colors.chevron}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={submit}
        accessibilityLabel="Admin key"
        className="mx-4 mt-5 h-[52px] rounded-2xl bg-card px-4 text-[17px] text-label"
      />
      <ErrorText>{error}</ErrorText>
      <View className="mt-2">
        <Button label="Unlock" onPress={submit} disabled={!value.trim()} loading={busy} />
      </View>
    </View>
  );
}

function UsersList() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string) => {
    try {
      setUsers((await listUsers(q)).users);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  // Reload on focus so balances edited on the user screen are current.
  useFocusEffect(
    useCallback(() => {
      void load(search);
    }, [load, search]),
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={lockAdmin} accessibilityRole="button" hitSlop={10}>
              <Text className="text-[17px] text-accent">Lock</Text>
            </Pressable>
          ),
        }}
      />
      <View className="mx-4 mb-2 mt-3 flex-row items-center rounded-xl bg-card px-3">
        <Ionicons name="search" size={18} color={Colors.secondary} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search email"
          placeholderTextColor={Colors.chevron}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          accessibilityLabel="Search users by email"
          className="h-10 flex-1 px-2 text-[16px] text-label"
        />
      </View>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {users === null && !error ? (
        <Centered>
          <ActivityIndicator color={Colors.secondary} />
        </Centered>
      ) : (
        <FlatList
          data={users ?? []}
          keyExtractor={(u) => u.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-[15px] text-secondary">No users</Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({ pathname: '/admin/[userId]', params: { userId: item.id } })
              }
              className="flex-row items-center border-b-[0.5px] border-separator px-4 py-3 active:bg-white/5"
            >
              <View className="flex-1 pr-3">
                <Text className="text-[16px] text-label" numberOfLines={1}>
                  {item.email}
                </Text>
                <Text className="mt-0.5 text-[13px] text-secondary">
                  Joined {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text className="mr-2 font-condensed text-[16px] text-label">
                {formatAmount(item.balance)} {item.currency}
              </Text>
              <Ionicons name="chevron-forward" size={17} color={Colors.chevron} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <View className="flex-1 items-center justify-center bg-background">{children}</View>;
}
