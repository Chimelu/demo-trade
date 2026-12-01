import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

import { ACCOUNT } from '../settings-items';

/** Centered account summary at the top of the first settings card. */
export function AccountCard({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center px-4 active:bg-white/5">
      <View className="mx-3 flex-1 items-center border-b-[0.5px] border-separator py-[14px]">
        <Text className="text-[17px] font-medium text-label">{ACCOUNT.balance}</Text>
        <Text className="mt-0.5 text-[15px] text-label">{ACCOUNT.broker}</Text>
        <Text className="mt-[10px] text-[15px] text-label">
          {ACCOUNT.login} - {ACCOUNT.server}
        </Text>
        <Text className="text-[15px] text-label">{ACCOUNT.accessPoint}</Text>
      </View>
      <View className="absolute right-4">
        <Ionicons name="chevron-forward" size={17} color={Colors.chevron} />
      </View>
    </Pressable>
  );
}
