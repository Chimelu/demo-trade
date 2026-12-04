import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { accountLine, accountName } from '@/features/accounts/account-display';
import { useSession } from '@/features/auth/session';
import { useAccountState } from '@/features/trade/account-store';
import { formatAmount } from '@/lib/format';

/**
 * MT5-style account header at the top of the first settings card: account name, email,
 * login + type, balance, and a chevron. Opens the Accounts list.
 */
export function AccountCard() {
  const { user } = useSession();
  const { account } = useAccountState();

  return (
    <Pressable
      onPress={() => router.push('/accounts')}
      accessibilityRole="button"
      accessibilityLabel="Accounts"
      className="px-4 active:bg-white/5"
    >
      <View className="mx-3 flex-row items-center border-b-[0.5px] border-separator py-[14px]">
        {/* Spacer the width of the chevron keeps the text centred. */}
        <View className="w-[17px]" />
        <View className="flex-1 items-center px-2">
          <Text className="text-[19px] font-medium text-label" numberOfLines={1}>
            {user ? accountName(user) : '—'}
          </Text>
          <Text className="mt-0.5 text-[15px] text-label" numberOfLines={1}>
          {user?.broker === 'deriv' ? 'Deriv(SVG)LLC' : 'Exness Technologies Ltd'}
            
       
          </Text>
          <Text className="mt-[10px] text-[15px] text-label" numberOfLines={1}>
          {user?.broker === 'deriv' ? '100318395 - DerivSVG-Server-02' : '274664777 - Exness - MT5Real'}
            
            {/* {user ? accountLine(user) : ''} */}
          </Text>
          <Text className="text-[15px] text-label" numberOfLines={1}>
            {/* {account ? `${formatAmount(account.balance)} ${account.currency}` : '—'} */}
            {user?.broker === 'deriv' ? 'Access Server - London 01' : 'Access Point #1'}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={Colors.chevron} />
      </View>
    </Pressable>
  );
}
