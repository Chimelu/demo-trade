import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Colors } from '@/constants/colors';

import type { SettingsItem } from '../settings-items';
import { SettingsIcon } from './settings-icon';

type Props = { item: SettingsItem; isLast: boolean; onPress?: () => void };

export function SettingsRow({ item, isLast, onPress }: Props) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center pl-4 active:bg-white/5">
      <View>
        <SettingsIcon icon={item.icon} />
        {item.badge ? <Badge count={item.badge} className="absolute -right-2 -top-2" /> : null}
      </View>

      {/* Text + accessory share the separator so it starts under the title, like iOS. */}
      <View
        className={`ml-[15px] min-h-[47px] flex-1 flex-row items-center py-[7px] pr-4 ${
          isLast ? '' : 'border-b-[0.5px] border-separator'
        }`}>
        <View className="flex-1 pr-3">
          <Text className="text-[17px] text-label" numberOfLines={1}>
            {item.title}
          </Text>
          {item.subtitle ? (
            <Text className="mt-px text-[15px] text-secondary" numberOfLines={1}>
              {item.subtitle}
            </Text>
          ) : null}
        </View>

        {item.accessory === 'chat' ? (
          <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-[#1E88E5]">
            <Ionicons name="reorder-three" size={18} color="#FFFFFF" />
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={17} color={Colors.chevron} />
        )}
      </View>
    </Pressable>
  );
}
