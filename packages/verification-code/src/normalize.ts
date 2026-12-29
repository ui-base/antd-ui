import type { VerificationCodeCharset } from './types';

const DIGIT = /\p{Nd}/u;

function toAsciiDigit(char: string): string {
  const code = char.codePointAt(0) ?? 0;
  let start = code;
  while (DIGIT.test(String.fromCodePoint(start - 1))) {
    start -= 1;
  }
  return String((code - start) % 10);
}

/** 解析有效的验证码位数。 */
export function resolveLength(length: number | undefined): number | undefined {
  return length != null && Number.isFinite(length) && length >= 1
    ? Math.floor(length)
    : undefined;
}

/** 过滤不符合的字符并截断到指定位数。全角字符和各语言的数字会转成半角。 */
export function normalizeCode(
  text: string,
  charset: VerificationCodeCharset,
  length: number | undefined,
): string {
  if (charset === 'any') {
    return length == null ? text : Array.from(text).slice(0, length).join('');
  }
  const ascii = text.normalize('NFKC').replace(/(?![0-9])\p{Nd}/gu, toAsciiDigit);
  const filtered = ascii.replace(charset === 'numeric' ? /[^0-9]/g : /[^0-9a-zA-Z]/g, '');
  return length == null ? filtered : filtered.slice(0, length);
}
