import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';

import { AccountCard } from './components/account-card';
import { SettingsCard } from './components/settings-card';
import { SettingsRow } from './components/settings-row';
import { SETTINGS_SECTIONS } from './settings-items';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="h-[52px] items-center justify-center">
        <Text className="text-[18px] font-semibold text-label">Settings</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}>
        {SETTINGS_SECTIONS.map((section, sectionIndex) => (
          <SettingsCard key={section.id}>
            {sectionIndex === 0 ? <AccountCard /> : null}
            {section.items.map((item, i) => (
              // Sub-screens aren't built yet; rows will navigate via item.href later.
              <SettingsRow key={item.id} item={item} isLast={i === section.items.length - 1} />
            ))}
          </SettingsCard>
        ))}
      </ScrollView>
    </View>
  );
}
