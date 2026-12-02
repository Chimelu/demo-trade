import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

import { GlassIconButton } from './glass-icon-button';

/** Title row for modal screens, with a close button on the left (iOS sheet style). */
export function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <View className="flex-row items-center px-4 pb-2 pt-3">
      <GlassIconButton onPress={onClose} accessibilityLabel="Close">
        <Ionicons name="close" size={26} color={Colors.label} />
      </GlassIconButton>
      <Text
        className="mx-2 flex-1 text-center font-condensed text-[21px] text-label"
        numberOfLines={1}
      >
        {title}
      </Text>
      {/* Balances the close button so the title stays centred. */}
      <View className="w-12" />
    </View>
  );
}
