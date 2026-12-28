import { useContext } from 'react';
import { ConfigContext } from './context.ts';
import type { I18nLanguage } from './i18n/languages.ts';
import type { ConfigContextValue } from './types.ts';
import { useDetectLanguage } from './use-detect-language.ts';
import { useDetectMobile } from './use-detect-mobile.ts';

/**
 * 读取全局 `isMobile` 与 `language`。
 * 未包裹 `ConfigProvider` 时，仍会按视口和语言环境自动判断。
 */
export function useConfig(): ConfigContextValue {
  const context = useContext(ConfigContext);
  const detectedMobile = useDetectMobile(768);
  const detectedLanguage = useDetectLanguage();

  if (context) {
    return context;
  }

  return {
    isMobile: detectedMobile,
    language: detectedLanguage,
  };
}

/** 读取当前是否为移动端。 */
export function useIsMobile(): boolean {
  return useConfig().isMobile;
}

/** 读取当前语言。 */
export function useLanguage(): I18nLanguage {
  return useConfig().language;
}
