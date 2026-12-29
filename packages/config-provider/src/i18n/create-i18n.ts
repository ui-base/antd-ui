import { I18n } from '@i18nx/react';
import {
  I18N_LANGUAGES,
  i18nLanguageAlias,
  resolveI18nLanguage,
  resolveI18nLocaleFile,
  type I18nLanguage,
} from './languages';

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
   * 文件名来自闭集；加载失败向上抛出。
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
/** 各实例的语言资源。`@i18nx/core` 加载完成后会把其中的加载函数替换成文案对象。 */
const resourceTables: Array<Record<string, unknown>> = [];

/**
 * 创建并注册包级 i18n 实例。
 * - `zh-CN` / `en-US` / `en-GB` 同步；其余按 `load` 按需加载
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
 *
 * 构建时 `import.meta.url` 会被展开成逐个语言的 `import()` 表，供打包工具识别。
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
      const dict = (await load(file)).default;
      if (dict == null) {
        throw new TypeError(`语言包缺少 default 导出：${file}`);
      }
      return dict;
    };
  }

  const i18n = new I18n({
    resources,
    defaultLanguage: 'zh-CN',
    languageAlias: i18nLanguageAlias,
  });
  instances.add(i18n);
  resourceTables.push(resources);
  return i18n;
}

function resolveTargetLanguage(language: string, fallbackLanguage: string) {
  return (
    resolveI18nLanguage(language) ?? resolveI18nLanguage(fallbackLanguage) ?? 'zh-CN'
  );
}

/** 是否还有实例需要异步加载该语言。同步语言和已加载的语言返回 `false`。 */
export function hasPendingI18nLanguage(
  language: string,
  fallbackLanguage = 'zh-CN',
): boolean {
  const resolved = resolveTargetLanguage(language, fallbackLanguage);
  return resourceTables.some((table) => typeof table[resolved] === 'function');
}

/**
 * 确保所有已注册包的对应语言资源已加载。
 * `I18n.Provider` 只注入当前语言码，不会加载异步 `resources`；
 * 在更新 React 语言上下文之前调用本函数。
 */
export async function ensureI18nLanguage(
  language: string,
  fallbackLanguage = 'zh-CN',
): Promise<void> {
  const resolved = resolveTargetLanguage(language, fallbackLanguage);
  await Promise.all([...instances].map((i18n) => i18n.changeLanguage(resolved)));
}
