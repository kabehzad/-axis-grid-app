export function getEnglishLabel(index: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  let i = index;

  while (i >= 0) {
    result = alphabet[i % 26] + result;
    i = Math.floor(i / 26) - 1;
  }

  return result;
}

export function getNumberLabel(index: number): string {
  return String(index + 1);
}
