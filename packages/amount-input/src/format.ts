type LocaleFormat = {
  group: string;
  decimal: string;
  draft: Intl.NumberFormat;
};

/** 归一化过程中临时代表分组符的字符。 */
const GROUP_MARK = '_';
const BIDI_MARKS = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const UNICODE_DIGIT = /\p{Nd}/u;
const NON_ASCII_DIGIT = /(?![0-9])\p{Nd}/gu;
/** 常规三位分组，以及印度式 `12,34,567` 分组。 */
const GROUPED_INTEGER = /^(?:\d{1,3}(?:_\d{3})+|\d{1,2}(?:_\d{2})+_\d{3})$/;
/** 分组符为 `.` 时，只有这种写法才按千分位理解。 */
const DOT_GROUPED_INTEGER = /^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/;

const localeCache = new Map<string, LocaleFormat>();
const digitCache = new Map<number, string>();

function localeFormat(language: string): LocaleFormat {
  const cached = localeCache.get(language);
  if (cached) {
    return cached;
  }
  const parts = new Intl.NumberFormat(language).formatToParts(1234567.5);
  const format = {
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
    draft: new Intl.NumberFormat(language, {
      maximumFractionDigits: 20,
      useGrouping: false,
    }),
  };
  localeCache.set(language, format);
  return format;
}

/** 把任意 Unicode 十进制数字换成 ASCII 数字。 */
function toAsciiDigit(char: string): string {
  const code = char.codePointAt(0) ?? 0;
  const cached = digitCache.get(code);
  if (cached != null) {
    return cached;
  }
  // Unicode 十进制数字按 0-9 连续排列，可能有多组紧挨着。
  let start = code;
  while (UNICODE_DIGIT.test(String.fromCodePoint(start - 1))) {
    start -= 1;
  }
  const digit = String((code - start) % 10);
  digitCache.set(code, digit);
  return digit;
}

/** 统一数字和负号，并去掉双向文本控制符。 */
function toAsciiText(text: string): string {
  return text
    .replace(BIDI_MARKS, '')
    .replace(/\u2212/g, '-')
    .replace(NON_ASCII_DIGIT, toAsciiDigit)
    .trim();
}

function markGroups(text: string, group: string): string {
  if (/\s/.test(group)) {
    return text.replace(/\s/g, GROUP_MARK);
  }
  if (group === "'" || group === '\u2019') {
    return text.replace(/['\u2019]/g, GROUP_MARK);
  }
  return text.split(group).join(GROUP_MARK);
}

/** 去掉合法的千分位；分组位置不合法时返回 `null`。 */
function stripGroups(mantissa: string): string | null {
  if (!mantissa.includes(GROUP_MARK)) {
    return mantissa;
  }
  const matched = /^([+-]?)([\d_]+)((?:\.\d*)?)$/.exec(mantissa);
  if (!matched || !GROUPED_INTEGER.test(matched[2] ?? '')) {
    return null;
  }
  return `${matched[1]}${(matched[2] ?? '').split(GROUP_MARK).join('')}${matched[3]}`;
}

/** 把本地化文本转成以 `.` 为小数点的 ASCII 文本。无法识别时返回 `null`。 */
function normalizeDisplayText(text: string, language: string): string | null {
  const { group, decimal } = localeFormat(language);
  const ascii = toAsciiText(text);
  if (ascii.includes(GROUP_MARK)) {
    return null;
  }

  const exponentAt = ascii.search(/[eE]/);
  let mantissa = exponentAt < 0 ? ascii : ascii.slice(0, exponentAt);
  const exponent = exponentAt < 0 ? '' : ascii.slice(exponentAt);

  if (decimal === '.') {
    mantissa = markGroups(mantissa, group);
  } else if (group === '.') {
    // `.` 是千分位的语言里，只有明确的千分位写法才去掉 `.`，否则当作小数点。
    if (mantissa.includes(decimal) || DOT_GROUPED_INTEGER.test(mantissa)) {
      mantissa = markGroups(mantissa, group);
    }
    mantissa = mantissa.split(decimal).join('.');
  } else {
    mantissa = markGroups(mantissa, group).split(decimal).join('.');
  }

  const stripped = stripGroups(mantissa);
  return stripped == null ? null : stripped + exponent;
}

/** 按语言格式化展示金额。 */
export function formatDisplayAmount(
  value: number,
  language: string,
  precision: number,
  grouped: boolean,
): string {
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping: grouped,
  }).format(value);
}

/** 生成编辑用的草稿：不带千分位，小数点和数字跟随当前语言。 */
export function formatDraftAmount(value: number, language: string): string {
  return localeFormat(language).draft.format(value).replace(BIDI_MARKS, '');
}

/** 生成不带科学计数的标准数字文本，供内部 `InputNumber` 使用。 */
export function toPlainNumberText(value: number): string {
  return value.toLocaleString('en-US', {
    useGrouping: false,
    maximumFractionDigits: 20,
  });
}

/**
 * 在 `.` 作千分位的语言里，把刚敲入的单个 `.` 换成当前语言的小数点，
 * 避免继续输入后含义从小数变成千分位。整段粘贴的内容保持原样。
 */
export function adaptTypedDecimal(
  previous: string,
  next: string,
  language: string,
): string {
  const { group, decimal } = localeFormat(language);
  if (group !== '.' || decimal === '.' || next.length !== previous.length + 1) {
    return next;
  }
  let index = 0;
  while (index < previous.length && previous[index] === next[index]) {
    index += 1;
  }
  if (next[index] !== '.' || previous.slice(index) !== next.slice(index + 1)) {
    return next;
  }
  return previous.slice(0, index) + decimal + previous.slice(index);
}

function isIncompleteDisplayText(normalized: string, allowExponent: boolean): boolean {
  if (
    normalized === '-' ||
    normalized === '+' ||
    normalized === '.' ||
    normalized === '-.' ||
    normalized === '+.'
  ) {
    return true;
  }
  return allowExponent && /^[+-]?(?:\d+\.?\d*|\.\d+)[eE][+-]?$/.test(normalized);
}

function isCompleteDisplayNumber(normalized: string, allowExponent: boolean): boolean {
  const pattern = allowExponent
    ? /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/
    : /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
  return pattern.test(normalized) && Number.isFinite(Number(normalized));
}

/**
 * 输入过程是否接受这段文本。
 * 空串允许清空；`-`、`.`、`1e` 这类未完成前缀暂时保留；其余必须能转成 Number。
 * `allowExponent` 为 `false` 时不接受 `e`，默认为 `true`。
 */
export function canAcceptDisplayInput(
  text: string,
  language: string,
  allowExponent = true,
): boolean {
  if (text === '') {
    return true;
  }
  const normalized = normalizeDisplayText(text, language);
  if (normalized == null) {
    return false;
  }
  if (normalized === '' || isIncompleteDisplayText(normalized, allowExponent)) {
    return true;
  }
  return isCompleteDisplayNumber(normalized, allowExponent);
}

/**
 * 把输入框文本解析成展示金额。
 * 识别当前语言的数字、小数点和合法的千分位。无法转成 Number 时返回 `null`。
 * `allowExponent` 为 `false` 时不解析科学计数，默认为 `true`。
 */
export function parseDisplayAmount(
  text: string | undefined,
  language: string,
  allowExponent = true,
): number | null {
  if (text == null) {
    return null;
  }
  const normalized = normalizeDisplayText(text, language);
  if (!normalized || !isCompleteDisplayNumber(normalized, allowExponent)) {
    return null;
  }
  return Number(normalized);
}
