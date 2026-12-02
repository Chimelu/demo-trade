import { useRouter, type Href } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';
import { signOut } from '@/features/auth/session';
import { confirm } from '@/lib/confirm';

import { AccountCard } from './components/account-card';
import { SettingsCard } from './components/settings-card';
import { SettingsRow } from './components/settings-row';
import { SETTINGS_SECTIONS, type SettingsItem } from './settings-items';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  async function handlePress(item: SettingsItem) {
    if (item.id === 'sign-out') {
      if (
        await confirm('Sign out?', 'You can sign back in with the same email.', 'Sign Out', true)
      ) {
        await signOut();
      }
    } else if (item.href) {
      router.push(item.href as Href);
    }
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="h-[52px] items-center justify-center">
        <Text className="text-[18px] font-semibold text-label">Settings</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {SETTINGS_SECTIONS.map((section, sectionIndex) => (
          <SettingsCard key={section.id}>
            {sectionIndex === 0 ? <AccountCard /> : null}
            {section.items.map((item, i) => (
              // Rows without an href (most MT5 menu items) aren't built yet and do nothing.
              <SettingsRow
                key={item.id}
                item={item}
                isLast={i === section.items.length - 1}
                onPress={item.href || item.id === 'sign-out' ? () => handlePress(item) : undefined}
              />
            ))}
          </SettingsCard>
        ))}
      </ScrollView>
    </View>
  );
}
