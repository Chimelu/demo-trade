import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '@/components/ui/glass-surface';

type Props = {
  visible: boolean;
  onClose: () => void;
  onDeposit?: () => void;
  onWithdrawal?: () => void;
};

/** MT5 "Balance" alert: dims the whole app (tab bar included) and offers the wired-up balance actions. */
export function BalanceDialog({ visible, onClose, onDeposit, onWithdrawal }: Props) {
  // Only offer actions that are wired up, plus Cancel.
  const actions = [
    ...(onDeposit ? [{ label: 'Deposit', onPress: onDeposit }] : []),
    ...(onWithdrawal ? [{ label: 'Withdrawal', onPress: onWithdrawal }] : []),
    { label: 'Cancel', onPress: undefined },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable className="flex-1 items-center justify-center bg-black/60 px-7" onPress={onClose}>
        {/* Swallow taps on the card so only the backdrop dismisses. */}
        <Pressable className="w-full" onPress={() => {}}>
          <GlassSurface style={styles.card}>
            <View className="px-[22px] pb-[22px] pt-6">
              <Text className="text-[17px] font-semibold text-label">Balance</Text>
              <Text className="mt-2 text-[16px] leading-[21px] text-secondary">
                Quickly navigate to account deposit/withdrawal pages on your broker&apos;s website
              </Text>
              <View className="mt-5 gap-[10px]">
                {actions.map((a) => (
                  <Pressable
                    key={a.label}
                    onPress={() => {
                      onClose();
                      a.onPress?.();
                    }}
                    className="h-[50px] items-center justify-center rounded-full bg-white/10 active:bg-white/20">
                    <Text className="text-[17px] font-medium text-label">{a.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </GlassSurface>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 34, backgroundColor: 'rgba(28,28,30,0.85)' },
});
