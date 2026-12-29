import { resolveI18nLanguage } from '@antd-ui/config-provider';
import {
  readAmount,
  resolveConvertOptions,
  resolvePrecision,
  toDisplayAmount,
} from './convert';
import { resolveCurrencyMeta } from './currency';

/**
 * 正负号显示方式，含义与 `Intl.NumberFormat` 的 `signDisplay` 一致。
 * `auto` 只显示负号；`exceptZero` 正数也显示 `+`；`always` 连 `0` 也显示 `+`；`never` 都不显示。
 */
export type AmountSignDisplay = 'auto' | 'exceptZero' | 'always' | 'never';

/**
 * 货币符号的位置。`auto` 跟随当前语言。
 * `before` / `after` 固定按从左到右排列，`before` 在数字左侧，`after` 在数字右侧，正负号总在最左。
 */
export type AmountSymbolPosition = 'auto' | 'before' | 'after';

/** 货币符号的形式。`narrowSymbol` 如 `$`，`symbol` 如 `US$`，`code` 如 `USD`。 */
export type AmountCurrencyDisplay = 'narrowSymbol' | 'symbol' | 'code';

/** 金额展示的换算与格式化参数。 */
export type AmountDisplayOptions = {
  /**
   * 多少个记账单位等于 1 个主单位，含义与 `AmountInput` 相同。
   * 必须是大于 `0` 的有限数字。
   * 默认值：`100`
   */
  scale?: number;
  /**
   * 1 个记账主单位等于多少展示金额，通常填汇率，含义与 `AmountInput` 相同。
   * 必须是大于 `0` 的有限数字。
   * 默认值：`1`
   */
  rate?: number;
  /** 展示小数位。未传时：有 `currency` 则跟随币种，否则为 `2`。 */
  precision?: number;
  /** 展示的币种，填 ISO 4217 代码。只提供默认的货币符号和小数位，不影响 `scale`。 */
  currency?: string;
  /**
   * 货币符号的形式。
   * 默认值：`narrowSymbol`
   */
  currencyDisplay?: AmountCurrencyDisplay;
  /**
   * 货币符号放在数字前还是数字后。
   * 默认值：`auto`
   */
  symbolPosition?: AmountSymbolPosition;
  /**
   * 正负号显示方式。按四舍五入后的展示金额判断。
   * 默认值：`auto`
   */
  signDisplay?: AmountSignDisplay;
  /**
   * 是否按当前语言显示千分位。
   * 默认值：`true`
   */
  grouped?: boolean;
  /**
   * 是否去掉小数末尾的 `0`，例如 `12.50` 显示为 `12.5`。
   * 默认值：`false`
   */
  trimTrailingZeros?: boolean;
};

/** 可展示的记账金额。字符串需为十进制数字，如 `"1234"`、`"-12.5"`。 */
export type AmountTextValue = number | string | null;

/** `formatAmount` 的参数。 */
export type FormatAmountOptions = AmountDisplayOptions & {
  /**
   * 语言，如 `zh-CN`、`en-US`。无法识别时回退默认值并给出警告。
   * 在组件里建议改用 `useFormatAmount`，自动跟随当前语言。
   * 默认值：`zh-CN`
   */
  language?: string;
  /** 自定义货币符号，优先于 `currency` 解析出的符号。传 `false` 或空串时不显示符号。 */
  symbol?: string | false;
};

export type AmountPart = {
  type: 'sign' | 'symbol' | 'integer' | 'fraction' | 'literal';
  value: string;
};

export type AmountParts = {
  /** 四舍五入后的展示金额。 */
  display: number;
  parts: AmountPart[];
  /** 是否固定按从左到右排列。 */
  fixed: boolean;
};

type TemplatePart = { type: 'sign' | 'symbol' | 'number' | 'literal'; value: string };
type Sign = 'minus' | 'plus' | 'none';

const DEFAULT_LANGUAGE = 'zh-CN';
const BIDI_ONLY = /^[\u061c\u200e\u200f]+$/;
const BIDI_MARKS = /[\u061c\u200e\u200f]/g;
const RTL_CHAR = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
const RTL_LANGUAGE = /^(?:ar|fa|he|ur|ps|kmr|ku|ckb|ug|yi|dv)(?:-|$)/;
const SPACE = '\u00a0';
const LRM = '\u200e';
const WORD_END = /(?:[\p{L}\p{N}\p{M}]|\p{L}\.)$/u;
const WORD_START = /^[\p{L}\p{N}]/u;
const DECIMAL_TEXT = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

const numberFormats = new Map<string, Intl.NumberFormat>();
const templates = new Map<string, TemplatePart[]>();
const currencyPrecisions = new Map<string, number | undefined>();
const warnedLanguages = new Set<string>();

/** 读取可展示的金额，接受有限数字和十进制数字字符串。 */
export function readTextAmount(value: AmountTextValue | undefined): number | null {
  if (typeof value === 'string') {
    const text = value.trim();
    return DECIMAL_TEXT.test(text) ? readAmount(Number(text)) : null;
  }
  return readAmount(value);
}

/** 是否传入了无法识别的金额。空值不算。 */
export function isInvalidTextAmount(value: AmountTextValue | undefined): boolean {
  if (value == null || (typeof value === 'string' && value.trim() === '')) {
    return false;
  }
  return readTextAmount(value) == null;
}

function currencyPrecision(code: string, language: string): number | undefined {
  const key = `${language}|${code}`;
  if (!currencyPrecisions.has(key)) {
    currencyPrecisions.set(key, resolveCurrencyMeta(code, language).precision);
  }
  return currencyPrecisions.get(key);
}

function numberFormat(
  language: string,
  precision: number,
  grouped: boolean,
  trim: boolean,
): Intl.NumberFormat {
  const key = `${language}|${precision}|${grouped}|${trim}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(language, {
      minimumFractionDigits: trim ? 0 : precision,
      maximumFractionDigits: precision,
      useGrouping: grouped,
    });
    numberFormats.set(key, format);
  }
  return format;
}

/** 取出某种语言下正负号、货币符号和数字的排列。`code` 为空时只排正负号和数字。 */
function getTemplate(
  language: string,
  code: string,
  currencyDisplay: AmountCurrencyDisplay,
  sign: Sign,
): TemplatePart[] {
  const key = `${language}|${code}|${currencyDisplay}|${sign}`;
  const cached = templates.get(key);
  if (cached) {
    return cached;
  }
  const format = new Intl.NumberFormat(language, {
    ...(code ? { style: 'currency', currency: code, currencyDisplay } : {}),
    signDisplay: sign === 'none' ? 'never' : 'always',
  });
  const template: TemplatePart[] = [];
  for (const part of format.formatToParts(sign === 'minus' ? -1 : 1)) {
    const last = template[template.length - 1];
    if (part.type === 'minusSign' || part.type === 'plusSign') {
      template.push({ type: 'sign', value: part.value });
    } else if (part.type === 'currency') {
      template.push({ type: 'symbol', value: part.value });
    } else if (part.type === 'literal') {
      template.push({ type: 'literal', value: part.value });
    } else if (last?.type !== 'number') {
      template.push({ type: 'number', value: '' });
    }
  }
  // 双向文本控制符并入相邻的正负号。
  for (let i = template.length - 1; i >= 0; i--) {
    const part = template[i]!;
    if (part.type !== 'literal' || !BIDI_ONLY.test(part.value)) {
      continue;
    }
    const next = template[i + 1];
    const prev = template[i - 1];
    if (next?.type === 'sign') {
      next.value = part.value + next.value;
      template.splice(i, 1);
    } else if (prev?.type === 'sign') {
      prev.value += part.value;
      template.splice(i, 1);
    }
  }
  templates.set(key, template);
  return template;
}

/** 只看靠近数字的一端：是文字、数字或 `Rs.` 这类缩写时需要空格。 */
function needsSpace(symbol: string, before: boolean): boolean {
  const text = symbol.replace(BIDI_MARKS, '');
  return before ? WORD_END.test(text) : WORD_START.test(text);
}

function isBefore(template: TemplatePart[]): boolean {
  return (
    template.findIndex((part) => part.type === 'symbol') <
    template.findIndex((part) => part.type === 'number')
  );
}

function arrange(
  language: string,
  code: string,
  currencyDisplay: AmountCurrencyDisplay,
  sign: Sign,
  customSymbol: string | undefined,
  position: AmountSymbolPosition,
): TemplatePart[] {
  const base = getTemplate(language, '', 'narrowSymbol', sign);
  const fixed = position === 'before' || position === 'after';
  let template = base;
  if (customSymbol) {
    const probe = getTemplate(language, 'USD', 'narrowSymbol', sign);
    template = getTemplate(
      language,
      'USD',
      needsSpace(customSymbol, isBefore(probe)) ? 'code' : 'narrowSymbol',
      sign,
    ).map((part) => (part.type === 'symbol' ? { ...part, value: customSymbol } : part));
  } else if (customSymbol == null && code) {
    template = getTemplate(language, code, currencyDisplay, sign);
  }
  if (!fixed) {
    return template;
  }

  const clean = base.map((part) => ({
    ...part,
    value: part.value.replace(BIDI_MARKS, ''),
  }));
  const signs = clean.filter((part) => part.type === 'sign');
  const number: TemplatePart = { type: 'number', value: '' };
  const found = template.find((part) => part.type === 'symbol');
  if (!found) {
    return [...signs, number];
  }
  const symbol: TemplatePart = {
    type: 'symbol',
    value: found.value.replace(BIDI_MARKS, ''),
  };
  const before = position === 'before';
  // 与语言默认方向一致时沿用该语言的间距。
  const spaced =
    before === isBefore(template)
      ? template.some((part) => part.type === 'literal' && /\s/.test(part.value))
      : needsSpace(symbol.value, before);
  const gap: TemplatePart[] = spaced ? [{ type: 'literal', value: SPACE }] : [];
  return before ? [...signs, symbol, ...gap, number] : [...signs, number, ...gap, symbol];
}

function resolveSign(display: number, signDisplay: AmountSignDisplay): Sign {
  if (signDisplay === 'never') {
    return 'none';
  }
  if (display < 0) {
    return 'minus';
  }
  if (signDisplay === 'always' || (signDisplay === 'exceptZero' && display > 0)) {
    return 'plus';
  }
  return 'none';
}

/**
 * 把记账金额拆成展示片段。金额无效时返回 `null`。
 * `customSymbol` 为 `''` 表示不显示符号。
 */
export function toAmountParts(
  value: AmountTextValue | undefined,
  language: string,
  options: AmountDisplayOptions,
  customSymbol?: string,
): AmountParts | null {
  const code = options.currency?.trim().toUpperCase() ?? '';
  const metaPrecision = code ? currencyPrecision(code, language) : undefined;
  const convertOptions = resolveConvertOptions({
    scale: options.scale,
    rate: options.rate,
    precision: resolvePrecision(options.precision, metaPrecision),
  });
  const stored = readTextAmount(value);
  const rounded =
    stored == null ? null : readAmount(toDisplayAmount(stored, convertOptions));
  if (rounded == null) {
    return null;
  }
  const display = rounded === 0 ? 0 : rounded;

  const validCode = metaPrecision == null ? '' : code;
  const symbol = customSymbol ?? (code && !validCode ? code : undefined);
  const position = options.symbolPosition ?? 'auto';
  const template = arrange(
    language,
    validCode,
    options.currencyDisplay ?? 'narrowSymbol',
    resolveSign(display, options.signDisplay ?? 'auto'),
    symbol,
    position,
  );

  let integer = '';
  let fraction = '';
  const digits = numberFormat(
    language,
    convertOptions.precision,
    options.grouped ?? true,
    options.trimTrailingZeros ?? false,
  ).formatToParts(Math.abs(display));
  for (const part of digits) {
    if (part.type === 'decimal' || part.type === 'fraction') {
      fraction += part.value;
    } else {
      integer += part.value;
    }
  }

  const parts: AmountPart[] = [];
  for (const part of template) {
    if (part.type !== 'number') {
      parts.push({ type: part.type, value: part.value });
      continue;
    }
    parts.push({ type: 'integer', value: integer });
    if (fraction) {
      parts.push({ type: 'fraction', value: fraction });
    }
  }
  return { display, parts, fixed: position === 'before' || position === 'after' };
}

function resolveLanguage(language: string | undefined): string {
  if (language == null || language === '') {
    return DEFAULT_LANGUAGE;
  }
  const resolved = resolveI18nLanguage(language);
  if (resolved) {
    return resolved;
  }
  if (!warnedLanguages.has(language)) {
    warnedLanguages.add(language);
    console.warn(`[formatAmount] 无法识别语言 ${language}，已使用 ${DEFAULT_LANGUAGE}`);
  }
  return DEFAULT_LANGUAGE;
}

/**
 * 把记账金额格式化成文本，规则与 `AmountText` 一致。
 * 例如 `formatAmount(123456, { currency: 'CNY' })` 得到 `¥1,234.56`。
 * `scale` 或 `rate` 非法时抛出 `RangeError`；金额无效时返回空串。
 */
export function formatAmount(
  value: AmountTextValue | undefined,
  options: FormatAmountOptions = {},
): string {
  const language = resolveLanguage(options.language);
  const symbol = options.symbol === false ? '' : (options.symbol ?? undefined);
  const result = toAmountParts(value, language, options, symbol);
  if (!result) {
    return '';
  }
  const text = result.parts.map((part) => part.value).join('');
  if (!result.fixed || !(RTL_LANGUAGE.test(language) || RTL_CHAR.test(text))) {
    return text;
  }
  // 纯文本没有 DOM 可设方向，用控制符把整段固定为从左到右。
  const body = result.parts
    .map((part) =>
      part.type === 'symbol' && RTL_CHAR.test(part.value)
        ? `${LRM}\u2068${part.value}\u2069${LRM}`
        : part.value,
    )
    .join('');
  return `\u2066${body}\u2069`;
}
