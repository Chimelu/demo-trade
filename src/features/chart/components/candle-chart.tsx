import { Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import type { Candle } from '../candles';

export const CHART_COLORS = {
  bull: '#1F8E7E',
  bear: '#C8483F',
  grid: '#2C2C30',
  axis: '#3A3A3E',
  axisText: '#C7C7CC',
  last: '#2BA597',
};

const AXIS_W = 68; // right price axis
const TIME_H = 26; // bottom time axis
const STEP = 1.5; // px per candle (MT5's zoomed-out density)
const PRICE_TICKS = 16;
const TIME_EVERY = 96; // candles between time labels (4 days of H1)
const GRID_EVERY = 48; // vertical grid lines every 2 days

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const timeLabel = (ms: number) => {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}:00`;
};

type Props = { candles: Candle[]; digits: number; width: number; height: number };

/** MT5-style candlestick chart: dashed grid, right price axis, bottom time axis, last-price line. */
export function CandleChart({ candles, digits, width, height }: Props) {
  const plotW = width - AXIS_W;
  const plotH = height - TIME_H;
  if (plotW <= 0 || plotH <= 0 || !candles.length) return null;

  // Newest candle sits a little in from the right edge, like MT5's chart shift.
  const shiftRight = 84;
  const visible = candles.slice(-Math.floor((plotW - shiftRight) / STEP));
  const xOf = (i: number) => plotW - shiftRight - (visible.length - 1 - i) * STEP;

  let lo = Infinity;
  let hi = -Infinity;
  for (const k of visible) {
    lo = Math.min(lo, k.l);
    hi = Math.max(hi, k.h);
  }
  const pad = (hi - lo) * 0.02;
  lo -= pad;
  hi += pad;
  const yOf = (p: number) => ((hi - p) / (hi - lo)) * plotH;

  // skip the bottom slot so it doesn't collide with the ••• menu
  const ticks = Array.from({ length: PRICE_TICKS - 1 }, (_, i) => hi - ((i + 0.5) * (hi - lo)) / PRICE_TICKS);
  const fromEnd = (i: number) => visible.length - 1 - i;
  const gridIdx = visible.map((_, i) => i).filter((i) => fromEnd(i) % GRID_EVERY === 30);
  const timeIdx = gridIdx.filter((i) => fromEnd(i) % TIME_EVERY === 30 && xOf(i) < plotW - 70);

  const last = visible[visible.length - 1];
  const lastY = yOf(last.c);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        {/* grid */}
        {ticks.map((p) => (
          <Line key={`h${p}`} x1={0} x2={plotW} y1={yOf(p)} y2={yOf(p)} stroke={CHART_COLORS.grid} strokeDasharray="4 4" strokeWidth={1} />
        ))}
        {gridIdx.map((i) => (
          <Line key={`v${i}`} x1={xOf(i)} x2={xOf(i)} y1={0} y2={plotH} stroke={CHART_COLORS.grid} strokeDasharray="4 4" strokeWidth={1} />
        ))}

        {/* candles */}
        {visible.map((k, i) => {
          const x = xOf(i);
          const color = k.c >= k.o ? CHART_COLORS.bull : CHART_COLORS.bear;
          const top = yOf(Math.max(k.o, k.c));
          const bodyH = Math.max(1, yOf(Math.min(k.o, k.c)) - top);
          return [
            <Line key={`w${k.t}`} x1={x} x2={x} y1={yOf(k.h)} y2={yOf(k.l)} stroke={color} strokeWidth={0.6} />,
            <Rect key={`b${k.t}`} x={x - 0.5} y={top} width={1} height={bodyH} fill={color} />,
          ];
        })}

        {/* last price line */}
        <Line x1={0} x2={plotW} y1={lastY} y2={lastY} stroke={CHART_COLORS.last} strokeDasharray="3 3" strokeWidth={1} />

        {/* axes */}
        <Line x1={plotW} x2={plotW} y1={0} y2={plotH} stroke={CHART_COLORS.axis} strokeWidth={1} />
        <Line x1={0} x2={width} y1={plotH} y2={plotH} stroke={CHART_COLORS.axis} strokeWidth={1} />
        {timeIdx.map((i) => (
          <Line key={`tt${i}`} x1={xOf(i)} x2={xOf(i)} y1={plotH} y2={plotH + 5} stroke={CHART_COLORS.axis} strokeWidth={1} />
        ))}
      </Svg>

      {/* price labels (Text over SVG renders crisper than SvgText) */}
      {ticks.map((p) => (
        <Text
          key={`pl${p}`}
          className="absolute text-[12.5px]"
          style={{ left: plotW + 6, top: yOf(p) - 8, color: CHART_COLORS.axisText }}>
          {p.toFixed(digits)}
        </Text>
      ))}
      <View className="absolute justify-center px-[5px]" style={{ left: plotW, top: lastY - 10, height: 20, width: AXIS_W, backgroundColor: CHART_COLORS.last }}>
        <Text className="text-[12.5px] text-white">{last.c.toFixed(digits)}</Text>
      </View>

      {/* time labels */}
      {timeIdx.map((i) => (
        <Text
          key={`tl${i}`}
          className="absolute text-[12.5px]"
          style={{ left: xOf(i) - 4, top: plotH + 5, color: CHART_COLORS.axisText }}>
          {timeLabel(visible[i].t)}
        </Text>
      ))}
    </View>
  );
}
