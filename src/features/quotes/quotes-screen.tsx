import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';
import { GlassIconButton } from '@/components/ui/glass-icon-button';
import { Colors } from '@/constants/colors';

import { QuoteRow } from './components/quote-row';
import { useQuotes } from './use-quotes';
import { WATCHLIST } from './watchlist';

export function QuotesScreen() {
  const insets = useSafeAreaInsets();
  const quotes = useQuotes(WATCHLIST);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-4 pb-2 pt-1.5">
        <GlassIconButton accessibilityLabel="Display mode">
          <MaterialCommunityIcons name="format-list-bulleted" size={24} color={Colors.label} />
        </GlassIconButton>
        <Text className="flex-1 pl-[56px] text-center text-[18px] font-semibold text-label">Quotes</Text>
        <View className="flex-row gap-[10px]">
          <GlassIconButton accessibilityLabel="Edit">
            <Ionicons name="pencil" size={22} color={Colors.label} />
          </GlassIconButton>
          <GlassIconButton accessibilityLabel="Search">
            <Ionicons name="search" size={24} color={Colors.label} />
          </GlassIconButton>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingTop: 6, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}>
        {WATCHLIST.map((item) => (
          <QuoteRow key={item.symbol} item={item} quote={quotes[item.symbol]} />
        ))}
      </ScrollView>
    </View>
  );
}
