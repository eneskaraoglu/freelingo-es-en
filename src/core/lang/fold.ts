// Replaces letters by their plain form, e.g. { á: 'a' }: "está" → "esta".
export const foldText = (text: string, map: Readonly<Record<string, string>> | undefined): string =>
  map ? [...text].map((c) => map[c] ?? c).join('') : text;
