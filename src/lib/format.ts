/** MT5 number style: space as thousands separator, "." decimals, e.g. 2 336.83 / -1 204.10 */
export function formatAmount(n: number, digits = 2): string {
  const fixed = Math.abs(n).toFixed(digits);
  const [int, dec] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const sign = n < 0 && Number(fixed) !== 0 ? '-' : '';
  return sign + grouped + (dec ? `.${dec}` : '');
}
