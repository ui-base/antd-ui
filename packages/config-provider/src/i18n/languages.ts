/**
 * 框架支持的语言标签（BCP 47）。
 * 列表与 antd locale 对齐；antd 的 `by_BY` / `tk_TK` 分别对应规范码 `be-BY` / `tk-TM`。
 * 翻译母本为 `zh-CN`。
 */
export const I18N_LANGUAGES = [
  'ar-EG',
  'az-AZ',
  'be-BY',
  'bg-BG',
  'bn-BD',
  'ca-ES',
  'cs-CZ',
  'da-DK',
  'de-DE',
  'el-GR',
  'en-GB',
  'en-US',
  'es-ES',
  'es-US',
  'et-EE',
  'eu-ES',
  'fa-IR',
  'fi-FI',
  'fr-BE',
  'fr-CA',
  'fr-FR',
  'ga-IE',
  'gl-ES',
  'he-IL',
  'hi-IN',
  'hr-HR',
  'hu-HU',
  'hy-AM',
  'id-ID',
  'is-IS',
  'it-IT',
  'ja-JP',
  'ka-GE',
  'kk-KZ',
  'km-KH',
  'kmr-IQ',
  'kn-IN',
  'ko-KR',
  'ku-IQ',
  'lt-LT',
  'lv-LV',
  'mk-MK',
  'ml-IN',
  'mn-MN',
  'mr-IN',
  'ms-MY',
  'my-MM',
  'nb-NO',
  'ne-NP',
  'nl-BE',
  'nl-NL',
  'pl-PL',
  'pt-BR',
  'pt-PT',
  'ro-RO',
  'ru-RU',
  'si-LK',
  'sk-SK',
  'sl-SI',
  'sq-AL',
  'sr-RS',
  'sv-SE',
  'ta-IN',
  'th-TH',
  'tk-TM',
  'tr-TR',
  'uk-UA',
  'ur-PK',
  'uz-UZ',
  'vi-VN',
  'zh-CN',
  'zh-HK',
  'zh-TW',
] as const;

/** 闭集中的规范语言码。 */
export type I18nLanguage = (typeof I18N_LANGUAGES)[number];

/**
 * 同一 primary language 下有多个地区时的默认落点（产品约定，非 BCP 47 强制）。
 * 仅一处时由 {@link resolveI18nLanguage} 自动落到该唯一项。
 */
const PRIMARY_DEFAULT = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  nl: 'nl-NL',
  pt: 'pt-PT',
  zh: 'zh-CN',
} as const satisfies Record<string, I18nLanguage>;

/** BCP 47 脚本子标签（小写键）→ 可用规范码 */
const SCRIPT_DEFAULT: Record<string, I18nLanguage> = {
  'zh-hans': 'zh-CN',
  'zh-hant': 'zh-TW',
};

/**
 * antd locale 文件名或 `locale.locale` 与 BCP 47 不一致时的别名（小写、连字符）。
 * 例如 `by_BY` / `by` → `be-BY`，`kmr_IQ` 的 locale 字段是 `ku`。
 */
const ANTD_LANGUAGE_ALIAS = {
  'by': 'be-BY',
  'by-by': 'be-BY',
  'ku': 'kmr-IQ',
  'tk-tk': 'tk-TM',
  'uz-latn': 'uz-UZ',
} as const satisfies Record<string, I18nLanguage>;

/**
 * 共用同一份译文文件的地区 → 小写文件名。
 * 例如 `fr-BE` / `fr-CA` 都读 `fr-fr`。
 */
export const I18N_LOCALE_FILE_ALIAS = {
  'en-GB': 'en-us',
  'fr-BE': 'fr-fr',
  'fr-CA': 'fr-fr',
  'nl-BE': 'nl-nl',
  'es-US': 'es-es',
} as const satisfies Partial<Record<I18nLanguage, string>>;

const languageByLower = new Map<string, I18nLanguage>(
  I18N_LANGUAGES.map((code) => [code.toLowerCase(), code]),
);

const languagesByPrimary = new Map<string, I18nLanguage[]>();
for (const code of I18N_LANGUAGES) {
  const primary = code.split('-')[0]!.toLowerCase();
  const list = languagesByPrimary.get(primary);
  if (list) list.push(code);
  else languagesByPrimary.set(primary, [code]);
}

/**
 * 将任意语言标签归一到 {@link I18N_LANGUAGES}（RFC 4647 Lookup + 前缀回退）。
 * - `_` → `-`，大小写不敏感
 * - 识别 antd 的 `by` / `by_BY` / `tk_TK` / `uz-latn` 等别名
 * - 自右向左截断子标签再精确匹配
 * - 只剩 primary 时：唯一候选直接用；多个则用 {@link PRIMARY_DEFAULT}
 */
export function resolveI18nLanguage(tag: string): I18nLanguage | undefined {
  const normalized = tag.trim().replaceAll('_', '-');
  if (!normalized || normalized === '*') return undefined;

  let range = normalized;
  while (true) {
    const lower = range.toLowerCase();
    const exact = languageByLower.get(lower);
    if (exact) return exact;

    const antd = ANTD_LANGUAGE_ALIAS[lower as keyof typeof ANTD_LANGUAGE_ALIAS];
    if (antd) return antd;

    const script = SCRIPT_DEFAULT[lower];
    if (script) return script;

    const dash = range.lastIndexOf('-');
    if (dash <= 0) {
      const primaryDefault = PRIMARY_DEFAULT[lower as keyof typeof PRIMARY_DEFAULT];
      if (primaryDefault) return primaryDefault;
      const only = languagesByPrimary.get(lower);
      if (only?.length === 1) return only[0];
      return undefined;
    }
    // 跳过单字符扩展子标签（如 `en-US-x-foo` 截到 `en-US-x` 后再截）
    range = range.slice(0, dash);
  }
}

/** 解析语言包文件名。`en-GB` 等别名落到共用文件。 */
export function resolveI18nLocaleFile(language: I18nLanguage): string {
  return (
    I18N_LOCALE_FILE_ALIAS[language as keyof typeof I18N_LOCALE_FILE_ALIAS] ??
    language.toLowerCase()
  );
}

const localeFiles = new Set(
  I18N_LANGUAGES.map((language) => resolveI18nLocaleFile(language)),
);

/** 是否为闭集中的语言包文件名（如 `ja-jp`、`fr-fr`）。 */
export function isI18nLocaleFile(file: string): boolean {
  return localeFiles.has(file);
}

/** 生成同一标签的横线 / 下划线，以及字母大小写的全部组合。 */
function collectAliasKeys(tag: string): string[] {
  const hyphen = tag.trim().replaceAll('_', '-');
  if (!hyphen) return [];

  const chars = [...hyphen];
  const letterAt: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (/[A-Za-z]/.test(chars[i]!)) letterAt.push(i);
  }

  const keys = new Set<string>();
  const total = 1 << letterAt.length;
  for (let mask = 0; mask < total; mask++) {
    const next = chars.slice();
    for (let bit = 0; bit < letterAt.length; bit++) {
      const index = letterAt[bit]!;
      const ch = chars[index]!;
      next[index] = mask & (1 << bit) ? ch.toUpperCase() : ch.toLowerCase();
    }
    const mixed = next.join('');
    keys.add(mixed);
    keys.add(mixed.replaceAll('-', '_'));
  }
  return [...keys];
}

function addAlias(
  alias: Record<string, I18nLanguage>,
  tag: string,
  language: I18nLanguage,
) {
  for (const key of collectAliasKeys(tag)) {
    alias[key] = language;
  }
}

function buildLanguageAlias(): Record<string, I18nLanguage> {
  const alias: Record<string, I18nLanguage> = {};

  for (const code of I18N_LANGUAGES) {
    addAlias(alias, code, code);
  }

  for (const [script, lang] of Object.entries(SCRIPT_DEFAULT)) {
    addAlias(alias, script, lang);
  }
  addAlias(alias, 'zh-Hans', 'zh-CN');
  addAlias(alias, 'zh-Hant', 'zh-TW');

  for (const [primary, lang] of Object.entries(PRIMARY_DEFAULT)) {
    addAlias(alias, primary, lang);
  }

  for (const [primary, list] of languagesByPrimary) {
    if (list.length === 1 && !(primary in PRIMARY_DEFAULT)) {
      addAlias(alias, primary, list[0]!);
    }
  }

  for (const [tag, lang] of Object.entries(ANTD_LANGUAGE_ALIAS)) {
    addAlias(alias, tag, lang);
  }

  return alias;
}

/**
 * 供 `@i18nx/react` 的 `languageAlias`：规范码及其横线 / 下划线 / 大小写写法，
 * 以及 primary、脚本、antd locale 别名。更完整的协商请用 {@link resolveI18nLanguage}。
 */
export const i18nLanguageAlias: Record<string, I18nLanguage> = buildLanguageAlias();
