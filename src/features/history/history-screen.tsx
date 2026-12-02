import { useRef, useState } from 'react';
import { ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';

import {
  HISTORY_HEADER_HEIGHT,
  HistoryHeader,
  type HistorySegment,
} from './components/history-header';
import { HistoryRow } from './components/history-row';
import { HistorySummary } from './components/history-summary';
import { summarize, type ClosedPosition, type Deal, type HistoryOrder } from './history-data';
import { useHistory } from './use-history';

export function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [segment, setSegment] = useState<HistorySegment>('deals');
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { data, error } = useHistory();
  const deals = data?.deals ?? [];
  const summary = summarize(deals);
  const empty =
    data &&
    (segment === 'deals' ? deals : segment === 'positions' ? data.positions : data.orders)
      .length === 0;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        // remount per segment so each opens at the newest (bottom) entry, like MT5
        key={segment}
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{
          paddingTop: insets.top + HISTORY_HEADER_HEIGHT + 18,
          paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <Text className="px-4 py-6 text-center text-[15px] text-sell">{error}</Text>
        ) : null}
        {empty ? (
          <Text className="px-4 py-6 text-center text-[15px] text-secondary">No history yet</Text>
        ) : null}
        {segment === 'deals' && <DealsList deals={deals} />}
        {segment === 'positions' && <PositionsList positions={data?.positions ?? []} />}
        {segment === 'orders' && <OrdersList orders={data?.orders ?? []} />}
        <HistorySummary summary={summary} />
      </ScrollView>

      <HistoryHeader segment={segment} onChangeSegment={setSegment} />
    </View>
  );
}

function DealsList({ deals }: { deals: Deal[] }) {
  return deals.map((d) =>
    d.kind === 'balance' ? (
      <HistoryRow key={d.id} title="Balance" detail={d.comment} time={d.time} value={d.amount} />
    ) : (
      <HistoryRow
        key={d.id}
        title={d.symbol}
        tag={{ text: `${d.side}, ${d.entry}`, tone: d.side }}
        detail={`${d.volume} at ${d.price}`}
        time={d.time}
        value={d.profit}
      />
    ),
  );
}

function PositionsList({ positions }: { positions: ClosedPosition[] }) {
  return positions.map((p) => (
    <HistoryRow
      key={p.id}
      title={p.symbol}
      tag={{ text: `${p.side} ${p.volume}`, tone: p.side }}
      detail={`${p.openPrice} → ${p.closePrice}`}
      time={p.time}
      value={p.profit}
    />
  ));
}

function OrdersList({ orders }: { orders: HistoryOrder[] }) {
  return orders.map((o) => (
    <HistoryRow
      key={o.id}
      title={o.symbol}
      tag={{ text: `${o.side} ${o.type}`, tone: o.side }}
      detail={`${o.volume} / ${o.volume} at ${o.price}`}
      time={o.time}
      status={o.state}
    />
  ));
}
