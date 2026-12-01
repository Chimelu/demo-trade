import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import type { SymbolIcon as Spec } from '../watchlist';

type Part = { flag: Flag } | { text: string; bg: string };
type Flag = 'gb' | 'ca' | 'us';

const FLAGS: Record<Flag, number> = {
  gb: require('@/assets/flags/gb.png'),
  ca: require('@/assets/flags/ca.png'),
  us: require('@/assets/flags/us.png'),
};

function Circle({ part, size }: { part: Part; size: number }) {
  if ('flag' in part) {
    return (
      <View className="overflow-hidden rounded-full border border-black" style={{ width: size, height: size }}>
        <Image source={FLAGS[part.flag]} contentFit="cover" style={{ width: '100%', height: '100%' }} />
      </View>
    );
  }
  return (
    <View
      className="items-center justify-center rounded-full border border-black"
      style={{ width: size, height: size, backgroundColor: part.bg }}>
      <Text className="font-semibold text-white" style={{ fontSize: size * 0.42 }}>
        {part.text}
      </Text>
    </View>
  );
}

/** 40pt symbol badge at the start of each quote row. */
export function SymbolIcon({ icon }: { icon: Spec }) {
  switch (icon.type) {
    case 'glyph':
      return (
        <View className="h-[34px] w-[34px] items-center justify-center rounded-full" style={{ backgroundColor: icon.bg }}>
          <MaterialCommunityIcons name={icon.glyph} size={22} color="#FFFFFF" />
        </View>
      );
    case 'letter':
      return (
        <View className="h-[34px] w-[34px] items-center justify-center rounded-full" style={{ backgroundColor: icon.bg }}>
          <Text className="text-[13px] font-medium text-white">{icon.text}</Text>
        </View>
      );
    case 'pair':
      return (
        <View className="h-[34px] w-[34px]">
          <View className="absolute left-0 top-0">
            <Circle part={icon.base} size={22} />
          </View>
          <View className="absolute bottom-0 right-0">
            <Circle part={icon.quote} size={22} />
          </View>
        </View>
      );
  }
}
