import type { IconSpec } from '@/components/ui/icon';

export type TabItem = {
  /** Route file name inside src/app/(tabs). Tabs whose route doesn't exist yet render but don't navigate. */
  name: 'quotes' | 'chart' | 'trade' | 'history' | 'settings';
  label: string;
  icon: IconSpec;
  badge?: number;
};

export const TABS: TabItem[] = [
  { name: 'quotes', label: 'Quotes', icon: { family: 'mci', name: 'swap-vertical' } },
  { name: 'chart', label: 'Chart', icon: { family: 'custom', name: 'candles' } },
  { name: 'trade', label: 'Trade', icon: { family: 'custom', name: 'trade' } },
  { name: 'history', label: 'History', icon: { family: 'mci', name: 'history' } },
  { name: 'settings', label: 'Settings', icon: { family: 'ion', name: 'settings-outline' }, badge: 2 },
];
