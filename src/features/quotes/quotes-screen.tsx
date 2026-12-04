import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';
import { GlassIconButton } from '@/components/ui/glass-icon-button';
import { Colors } from '@/constants/colors';
import { useBroker } from '@/features/auth/session';
import { SYMBOLS } from '@/features/trade/trade-data';
import { notify } from '@/lib/confirm';

import { QuoteRow } from './components/quote-row';
import { derivFeed } from './quote-feed';
import { useQuotes } from './use-quotes';
import { WATCHLISTS } from './watchlist';

export function QuotesScreen() {
  const insets = useSafeAreaInsets();
  // Deriv accounts get Deriv's synthetic indices with live Deriv prices; Exness keeps its feed.
  const broker = useBroker();
  const watchlist = WATCHLISTS[broker];
  const quotes = useQuotes(
    watchlist,
    broker === 'deriv' ? derivFeed : undefined,
    broker === 'deriv' ? true : undefined,
  );

  // Tapping a quote opens a market order for it. Only symbols the backend can trade are allowed.
  function openOrder(symbol: string) {
    if (SYMBOLS[symbol]?.broker !== broker) {
      notify('Trading unavailable', `${symbol} can't be traded on this demo account yet.`);
      return;
    }
    router.push({ pathname: '/place-trade', params: { symbol } });
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-4 pb-2 pt-1.5">
        <GlassIconButton accessibilityLabel="Display mode">
          <SymbolView
            name="list.bullet"
            size={21}
            weight="medium"
            tintColor={Colors.label}
            fallback={
              <MaterialCommunityIcons name="format-list-bulleted" size={24} color={Colors.label} />
            }
          />
        </GlassIconButton>
        <Text className="flex-1 pl-[56px] text-center text-[18px] font-semibold text-label">Quotes</Text>
        <View className="flex-row gap-[10px]">
          <GlassIconButton accessibilityLabel="Edit">
            <SymbolView
              name="pencil"
              size={22}
              weight="medium"
              tintColor={Colors.label}
              fallback={<Ionicons name="pencil-outline" size={22} color={Colors.label} />}
            />
          </GlassIconButton>
          <GlassIconButton accessibilityLabel="Search">
            <SymbolView
              name="magnifyingglass"
              size={21}
              weight="semibold"
              tintColor={Colors.label}
              fallback={<Ionicons name="search" size={24} color={Colors.label} />}
            />
          </GlassIconButton>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingTop: 6, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}
        showsVerticalScrollIndicator={false}>
        {watchlist.map((item) => (
          <QuoteRow
            key={item.symbol}
            item={item}
            quote={quotes[item.symbol]}
            onPress={() => openOrder(item.symbol)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
