import { Text, View } from 'react-native';

import { Icon } from '@/components/ui/icon';

import type { SettingsIconSpec } from '../settings-items';

const TILE = 'h-[30px] w-[30px] items-center justify-center overflow-hidden rounded-[7px]';

/** The colored rounded-square app icon at the start of each settings row. */
export function SettingsIcon({ icon }: { icon: SettingsIconSpec }) {
  switch (icon.type) {
    case 'glyph':
      return (
        <View className={TILE} style={{ backgroundColor: icon.bg }}>
          <Icon icon={icon.glyph} size={19} color={icon.color ?? '#FFFFFF'} />
        </View>
      );

    case 'mql5':
      return (
        <View className={`${TILE} bg-[#2A62C9]`}>
          <Text className="text-[9.5px] font-extrabold italic tracking-tighter text-white">
            MQL<Text className="text-[#F5A623]">5</Text>
          </Text>
        </View>
      );

    case 'language':
      return (
        <View className={`${TILE} flex-row`}>
          <View className="h-full flex-1 items-center justify-center bg-[#2F7CF6]">
            <Text className="text-[13px] font-bold text-white">A</Text>
          </View>
          <View className="h-full flex-1 items-center justify-center bg-[#F2F2F7]">
            <Text className="text-[11px] font-semibold text-[#6E6E73]">文</Text>
          </View>
        </View>
      );
  }
}
