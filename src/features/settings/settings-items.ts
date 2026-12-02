import type { IconSpec } from '@/components/ui/icon';

export type SettingsIconSpec =
  | { type: 'glyph'; bg: string; glyph: IconSpec; color?: string }
  | { type: 'mql5' }
  | { type: 'language' };

export type SettingsItem = {
  id: string;
  title: string;
  subtitle?: string;
  icon: SettingsIconSpec;
  badge?: number;
  /** 'chevron' (default) or the round blue chat button shown on Chat and Messages. */
  accessory?: 'chevron' | 'chat';
  /** Future route for this row. Not wired yet. */
  href?: string;
};

export type SettingsSection = { id: string; items: SettingsItem[] };

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: 'account',
    items: [
      {
        id: 'new-account',
        title: 'New Account',
        icon: { type: 'glyph', bg: '#34C759', glyph: { family: 'mci', name: 'account-plus' } },
      },
      {
        id: 'mailbox',
        title: 'Mailbox',
        subtitle: 'Welcome to the trading platform - Trading with MetaTrader 5',
        icon: { type: 'glyph', bg: '#5AC8FA', glyph: { family: 'mci', name: 'email' } },
      },
      {
        id: 'news',
        title: 'News',
        subtitle: 'Ethereum sets December 15 Glamsterdam upgrade date',
        icon: { type: 'glyph', bg: '#FF9F0A', glyph: { family: 'mci', name: 'book-open-variant' } },
      },
      {
        id: 'tradays',
        title: 'Tradays',
        subtitle: 'Economic calendar',
        icon: { type: 'glyph', bg: '#E0352B', glyph: { family: 'mci', name: 'calendar-month' } },
      },
    ],
  },
  {
    id: 'community',
    items: [
      {
        id: 'chat',
        title: 'Chat and Messages',
        subtitle: 'Sign in to MQL5.community!',
        icon: { type: 'glyph', bg: '#3A6FD8', glyph: { family: 'mci', name: 'thumb-up' } },
        badge: 2,
        accessory: 'chat',
      },
      { id: 'traders-community', title: 'Traders Community', icon: { type: 'mql5' } },
      {
        id: 'algo-trading',
        title: 'MQL5 Algo Trading',
        icon: { type: 'glyph', bg: '#2AABEE', glyph: { family: 'fa5', name: 'telegram-plane' } },
      },
    ],
  },
  {
    id: 'app',
    items: [
      {
        id: 'otp',
        title: 'OTP',
        subtitle: 'One-time password generator',
        icon: { type: 'glyph', bg: '#34C759', glyph: { family: 'mci', name: 'key-variant' } },
      },
      { id: 'interface', title: 'Interface', subtitle: 'English', icon: { type: 'language' } },
      {
        id: 'charts',
        title: 'Charts',
        icon: { type: 'glyph', bg: '#0A84FF', glyph: { family: 'custom', name: 'candles' } },
      },
      {
        id: 'journal',
        title: 'Journal',
        icon: {
          type: 'glyph',
          bg: '#D1D1D6',
          color: '#8E8E93',
          glyph: { family: 'mci', name: 'format-align-left' },
        },
      },
      {
        id: 'app-settings',
        title: 'Settings',
        icon: { type: 'glyph', bg: '#8E8E93', glyph: { family: 'ion', name: 'settings-sharp' } },
      },
      {
        id: 'about',
        title: 'About',
        icon: { type: 'glyph', bg: '#0A84FF', glyph: { family: 'mci', name: 'information-variant' } },
      },
    ],
  },
  {
    id: 'session',
    items: [
      {
        id: 'admin',
        title: 'Admin',
        subtitle: 'Edit users, positions and trade history',
        icon: { type: 'glyph', bg: '#5E5CE6', glyph: { family: 'mci', name: 'shield-account' } },
        href: '/admin',
      },
      {
        id: 'sign-out',
        title: 'Sign Out',
        icon: { type: 'glyph', bg: '#FF3B30', glyph: { family: 'mci', name: 'logout' } },
      },
    ],
  },
];
