import { I18n } from '@i18nx/react';
import { normalizeLanguage } from '../language';
import {
  I18N_LANGUAGES,
  i18nLanguageAlias,
  resolveI18nLocaleFile,
  type I18nLanguage,
} from './languages';

/** 与母本同结构，叶子文案不要求字面量相同。 */
export type I18nMessageTree<T> = T extends string
  ? string
  : T extends object
    ? { [K in keyof T]: I18nMessageTree<T[K]> }
    : T;

type CreateI18nOptions = {
  /**
   * 语言包，键为小写文件名（如 `zh-cn`、`ja-jp`）。
   * `en-GB`、`fr-BE` 等走文件别名，共用对应文件。
   */
  locales: Record<string, object>;
  /**
   * 语言包缺失时使用的回退语言。
   * 默认值：`zh-CN`
   */
  fallbackLanguage?: string;
};

type MotherCopy<Locales extends Record<string, object>> = Locales extends {
  'zh-cn': infer T extends object;
}
  ? T
  : Locales[string];

type I18nResourcesFromOptions<T extends object> = {
  [K in I18nLanguage]: K extends 'zh-CN' ? T : I18nMessageTree<T>;
};

/** 包级 i18n 实例，即 `@i18nx/react` 的 `I18n`。 */
export type PackageI18n<T extends object> = I18n<
  I18nResourcesFromOptions<T>,
  I18nLanguage,
  'zh-CN'
>;

type FallbackWritable = {
  _fallbackLanguage: string;
};

/**
 * 按指定语言取文案。当前语言没有对应文案时，回退 `fallbackLanguage`。
 * `ConfigProvider` 的回退语言通过这里生效，不改实例上的默认语言。
 */
export function translateWithFallback(
  i18n: { t: (...args: never[]) => string },
  key: string,
  params: Record<string, unknown> | undefined,
  language: string | undefined,
  fallbackLanguage: string,
): string {
  const fallback = normalizeLanguage(fallbackLanguage);
  const state = i18n as unknown as FallbackWritable;
  const previous = state._fallbackLanguage;
  const translate = i18n.t as (
    key: string,
    params?: Record<string, unknown>,
    language?: string,
  ) => string;
  state._fallbackLanguage = fallback;
  try {
    return translate(key, params, language);
  } finally {
    state._fallbackLanguage = previous;
  }
}

/**
 * 创建包级 i18n 实例。全部语言同步可用，SSR 首屏即可读到对应文案。
 * - 按语言码解析文件别名后读取 `locales`
 * - 缺文件时回退 `fallbackLanguage` 对应语言包
 * - 回退语言包缺失时抛错，不改用其它语言
 * - 统一挂上 {@link i18nLanguageAlias}
 *
 * ```ts
 * createI18n({ locales });
 * ```
 */
export function createI18n<const Locales extends Record<string, object>>(
  opts: CreateI18nOptions & { locales: Locales },
): PackageI18n<MotherCopy<Locales>> {
  const fallbackLanguage = normalizeLanguage(opts.fallbackLanguage);
  const fallbackFile = resolveI18nLocaleFile(fallbackLanguage);
  const fallbackPack = opts.locales[fallbackFile] as
    I18nMessageTree<MotherCopy<Locales>> | undefined;
  if (fallbackPack == null) {
    throw new TypeError(`缺少回退语言包：${fallbackFile}`);
  }

  const entries: Array<[I18nLanguage, object]> = [];
  for (const lang of I18N_LANGUAGES) {
    const pack = opts.locales[resolveI18nLocaleFile(lang)];
    if (pack != null) {
      entries.push([lang, pack]);
    }
  }
  const resources = Object.fromEntries(entries) as I18nResourcesFromOptions<
    MotherCopy<Locales>
  >;

  // 插值参数类型跟母本 `zh-CN` 走；运行时默认语言用回退语言。
  return new I18n({
    resources,
    defaultLanguage: fallbackLanguage as 'zh-CN',
    languageAlias: i18nLanguageAlias,
  });
}
