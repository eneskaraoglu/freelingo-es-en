// Text matchers for tests built from interface strings (src/i18n/), so tests
// stay valid for every source language.
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const contains = (text: string) => new RegExp(escape(text));
export const startsWith = (text: string) => new RegExp(`^${escape(text)}`);
export const endsWith = (text: string) => new RegExp(`${escape(text)}$`);
export const oneOf = (...texts: string[]) => new RegExp(texts.map(escape).join('|'));
