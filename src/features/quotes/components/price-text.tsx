import { Text, View } from 'react-native';

/**
 * Split a price MT5-style: small prefix, two big "pip" digits, and, for odd digit counts,
 * the last (fractional point) digit as a superscript.
 *   59588.38 (2) → "59588." "38"        3658.566 (3) → "3658." "56" "6"
 *   50996.3  (1) → "509" "96." "3"      1.86517  (5) → "1.86" "51" "7"
 */
export function splitPrice(price: number, digits: number) {
  const s = price.toFixed(digits);
  const hasSup = digits % 2 === 1;
  const sup = hasSup ? s.slice(-1) : '';
  const rest = hasSup ? s.slice(0, -1) : s;

  let i = rest.length;
  let count = 0;
  while (i > 0 && count < 2) {
    i -= 1;
    if (rest[i] !== '.') count += 1;
  }
  return { small: rest.slice(0, i), big: rest.slice(i), sup };
}

type Props = { price: number; digits: number; colorClass: string };

export function PriceText({ price, digits, colorClass }: Props) {
  const { small, big, sup } = splitPrice(price, digits);
  return (
    <View className="flex-row items-start">
      {/* Nested so the small prefix and the big pips share one baseline, like MT5. */}
      <Text className={`font-condensed text-[28px] leading-[31px] ${colorClass}`}>
        <Text className="text-[19px]">{small}</Text>
        {big}
      </Text>
      {sup ? (
        <Text className={`mt-[2px] font-condensed text-[14px] ${colorClass}`}>{sup}</Text>
      ) : null}
    </View>
  );
}
