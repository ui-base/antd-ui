import { resolveI18nLanguage, type I18nLanguage } from './i18n/languages.ts';

const fallbackLanguage: I18nLanguage = 'zh-CN';

/** 将语言码规范为闭集中的 BCP 47 写法，无法识别时回退 `zh-CN`。 */
export function normalizeLanguage(input?: string): I18nLanguage {
  return resolveI18nLanguage(input ?? '') ?? fallbackLanguage;
}

/**
 * 读取浏览器语言。
 * Node 也有 `navigator`，SSR 时不能拿它当用户语言。
 */
export function readNavigatorLanguage(): string | undefined {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return undefined;
  }
  return navigator.language;
}

/** 解析最终语言：显式传入优先，否则跟随 antd locale 与浏览器语言。 */
export function resolveLanguage(params: {
  language?: string;
  antdLocale?: string;
  browserLanguage?: string;
}): I18nLanguage {
  return normalizeLanguage(
    params.language ?? params.antdLocale ?? params.browserLanguage ?? fallbackLanguage,
  );
}
