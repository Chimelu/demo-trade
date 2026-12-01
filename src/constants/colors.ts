/**
 * Raw color values for places that can't take a Tailwind className
 * (icon `color` props, StatusBar, navigation theme). Keep in sync with tailwind.config.js.
 */
export const Colors = {
  background: '#000000',
  card: '#1C1C1E',
  elevated: '#2C2C2E',
  separator: '#38383A',
  label: '#FFFFFF',
  secondary: '#8E8E93',
  chevron: '#5A5A5F',
  accent: '#0A84FF',
  danger: '#FF3B30',
  buy: '#3D85F7',
  sell: '#E8554A',
  muted: '#B4B4B9',
} as const;
