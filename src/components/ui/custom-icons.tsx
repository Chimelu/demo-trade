import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';

type Props = { size: number; color: string };

/** Trade header balance button: card with a top stripe and a row of four dots (MT5 iOS glyph). */
export function CardGlyph({ size, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={2.5} y={5} width={19} height={14} rx={2.2} stroke={color} strokeWidth={1.6} />
      <Line x1={2.5} y1={8.6} x2={21.5} y2={8.6} stroke={color} strokeWidth={1.6} />
      {[7, 10.33, 13.67, 17].map((cx) => (
        <Circle key={cx} cx={cx} cy={13.4} r={1} fill={color} />
      ))}
    </Svg>
  );
}

/** Trade tab: rounded square with a zig-zag uptrend line (MT5 iOS glyph). */
export function TradeGlyph({ size, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={3} width={18} height={18} rx={3.5} stroke={color} strokeWidth={2} />
      <Polyline
        points="7,15.5 10.5,11 13.5,13.8 17.2,8.2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** History sort button: up/down arrows next to three lines. */
export function SortGlyph({ size, color }: Props) {
  const s = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={5} y1={4} x2={5} y2={18} {...s} />
      <Polyline points="2.2,6.8 5,4 7.8,6.8" {...s} />
      <Line x1={10} y1={6} x2={10} y2={20} {...s} />
      <Polyline points="7.2,17.2 10,20 12.8,17.2" {...s} />
      <Line x1={15} y1={7} x2={22} y2={7} {...s} />
      <Line x1={15} y1={12} x2={22} y2={12} {...s} />
      <Line x1={15} y1={17} x2={22} y2={17} {...s} />
    </Svg>
  );
}

/** Spread marker on quote rows: two bars joined by a line. */
export function SpreadGlyph({ size, color }: Props) {
  const s = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1={4} y1={5} x2={4} y2={19} {...s} />
      <Line x1={20} y1={5} x2={20} y2={19} {...s} />
      <Line x1={4} y1={9} x2={20} y2={9} {...s} />
      <Line x1={4} y1={15} x2={20} y2={15} {...s} />
    </Svg>
  );
}

/** Chart tab: two candlesticks, one solid and one hollow (MT5 iOS glyph). */
export function CandlesGlyph({ size, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* solid candle */}
      <Line x1={8} y1={3.5} x2={8} y2={21} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Rect x={5.4} y={8.5} width={5.2} height={9} rx={0.8} fill={color} />
      {/* hollow candle */}
      <Line x1={16} y1={3} x2={16} y2={6.4} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1={16} y1={15.6} x2={16} y2={19} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Rect x={13.8} y={6.4} width={4.4} height={9.2} rx={0.8} stroke={color} strokeWidth={1.7} />
    </Svg>
  );
}
