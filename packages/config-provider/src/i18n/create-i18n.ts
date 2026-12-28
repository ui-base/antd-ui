import { I18n } from '@i18nx/react';
import { isMissingLocaleModule } from './load-locale.ts';
import {
  I18N_LANGUAGES,
  i18nLanguageAlias,
  resolveI18nLanguage,
  resolveI18nLocaleFile,
  type I18nLanguage,
} from './languages.ts';

/** 与母本同结构，叶子文案不要求字面量相同。 */
export type I18nMessageTree<T> = T extends string
  ? string
  : T extends object
    ? { [K in keyof T]: I18nMessageTree<T[K]> }
    : T;

type CreateI18nOptions<T extends object> = {
  zh: T;
  en: I18nMessageTree<T>;
  /**
   * 按小写文件名加载语言包（如 `ja-jp`）。
   * 语言包文件不存在时回退到 `en`；其它加载错误向上抛出。
   */
  load?: (file: string) => Promise<{ default: I18nMessageTree<T> }>;
};

type I18nResourcesFromOptions<T extends object> = {
  [K in I18nLanguage]: K extends 'zh-CN'
    ? T
    : K extends 'en-US' | 'en-GB'
      ? I18nMessageTree<T>
      : I18nMessageTree<T> | (() => Promise<I18nMessageTree<T>>);
};

/** 包级 i18n 实例，即 `@i18nx/react` 的 `I18n`。 */
export type PackageI18n<T extends object> = I18n<
  I18nResourcesFromOptions<T>,
  I18nLanguage,
  'zh-CN'
>;

const instances = new Set<I18n<any, any, any>>();

/**
 * 创建并注册包级 i18n 实例。
 * - `zh-CN` / `en-US` / `en-GB` 同步；其余按 `load` 按需加载（文件不存在时回退 `en`）
 * - `defaultLanguage` 固定为 `zh-CN`
 * - 统一挂上 {@link i18nLanguageAlias}；异步语言需先 `changeLanguage` / {@link ensureI18nLanguage} 再翻译
 *
 * ```ts
 * createI18n({
 *   zh,
 *   en,
 *   load: (file) => loadI18nLocale(import.meta.url, file),
 * });
 * ```
 */
export function createI18n<const T extends object>(
  opts: CreateI18nOptions<T>,
): PackageI18n<T> {
  const resources = {} as I18nResourcesFromOptions<T>;

  for (const lang of I18N_LANGUAGES) {
    if (lang === 'zh-CN') {
      resources[lang] = opts.zh;
      continue;
    }
    if (lang === 'en-US' || lang === 'en-GB' || !opts.load) {
      resources[lang] = opts.en;
      continue;
    }

    const file = resolveI18nLocaleFile(lang);
    const load = opts.load;
    resources[lang] = async () => {
      try {
        const dict = (await load(file)).default;
        if (dict == null) {
          throw new TypeError(`语言包缺少 default 导出：${file}`);
        }
        return dict;
      } catch (error) {
        if (isMissingLocaleModule(error)) {
          return opts.en;
        }
        throw error;
      }
    };
  }

  const i18n = new I18n({
    resources,
    defaultLanguage: 'zh-CN',
    languageAlias: i18nLanguageAlias,
  });
  instances.add(i18n);
  return i18n;
}

/**
 * 确保所有已注册包的对应语言资源已加载。
 * `I18n.Provider` 只注入当前语言码，不会加载异步 `resources`；
 * 在更新 React 语言上下文之前调用本函数。
 */
export async function ensureI18nLanguage(language: string): Promise<void> {
  const resolved = resolveI18nLanguage(language) ?? 'zh-CN';
  await Promise.all([...instances].map((i18n) => i18n.changeLanguage(resolved)));
}
