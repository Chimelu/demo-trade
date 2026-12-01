import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { CandlesGlyph, TradeGlyph } from './custom-icons';

/**
 * One icon descriptor shape for the whole app, so data files (tabs, menus)
 * can reference icons from any vector-icon family.
 */
export type IconSpec =
  | { family: 'mci'; name: ComponentProps<typeof MaterialCommunityIcons>['name'] }
  | { family: 'ion'; name: ComponentProps<typeof Ionicons>['name'] }
  | { family: 'mi'; name: ComponentProps<typeof MaterialIcons>['name'] }
  | { family: 'fa5'; name: ComponentProps<typeof FontAwesome5>['name'] }
  | { family: 'custom'; name: 'trade' | 'candles' };

type IconProps = { icon: IconSpec; size: number; color: string };

export function Icon({ icon, size, color }: IconProps) {
  switch (icon.family) {
    case 'mci':
      return <MaterialCommunityIcons name={icon.name} size={size} color={color} />;
    case 'ion':
      return <Ionicons name={icon.name} size={size} color={color} />;
    case 'mi':
      return <MaterialIcons name={icon.name} size={size} color={color} />;
    case 'fa5':
      return <FontAwesome5 name={icon.name} size={size} color={color} solid />;
    case 'custom':
      return icon.name === 'trade' ? (
        <TradeGlyph size={size} color={color} />
      ) : (
        <CandlesGlyph size={size} color={color} />
      );
  }
}
