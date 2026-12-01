import { Text, View } from 'react-native';

type BadgeProps = { count: number; className?: string };

/** Red iOS-style notification count bubble. Position it from the parent. */
export function Badge({ count, className = '' }: BadgeProps) {
  if (count <= 0) return null;
  return (
    <View
      className={`h-[20px] min-w-[20px] items-center justify-center rounded-full bg-danger px-1 ${className}`}>
      <Text className="text-[12px] font-semibold text-white">{count > 99 ? '99+' : count}</Text>
    </View>
  );
}
