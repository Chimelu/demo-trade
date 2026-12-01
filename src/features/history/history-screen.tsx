import { useRef, useState } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_HEIGHT } from '@/components/navigation/bottom-tab-bar';

import { HISTORY_HEADER_HEIGHT, HistoryHeader, type HistorySegment } from './components/history-header';
import { HistoryRow } from './components/history-row';
import { HistorySummary } from './components/history-summary';
import { DEALS, ORDERS, POSITIONS, summarize } from './history-data';

const summary = summarize(DEALS);

export function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [segment, setSegment] = useState<HistorySegment>('deals');
  const scrollRef = useRef<ScrollViewInstance>(null);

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
        showsVerticalScrollIndicator={false}>
        {segment === 'deals' && <DealsList />}
        {segment === 'positions' && <PositionsList />}
        {segment === 'orders' && <OrdersList />}
        <HistorySummary summary={summary} />
      </ScrollView>

      <HistoryHeader segment={segment} onChangeSegment={setSegment} />
    </View>
  );
}

function DealsList() {
  return DEALS.map((d) =>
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

function PositionsList() {
  return POSITIONS.map((p) => (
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

function OrdersList() {
  return ORDERS.map((o) => (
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
