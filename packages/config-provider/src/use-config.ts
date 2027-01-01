import { useContext } from 'react';
import { useIsMobile as useUserAgentIsMobile } from 'useragent-detector/react';
import { ConfigContext } from './context';
import type { I18nLanguage } from './i18n/languages';
import type { ConfigContextValue } from './types';
import { DEFAULT_FALLBACK_LANGUAGE } from './language';
import { useDetectLanguage } from './use-detect-language';

/**
 * 读取全局 `isMobile`、`language` 与 `fallbackLanguage`。
 * 未包裹 `ConfigProvider` 时，仍会按 User-Agent 和语言环境自动判断。
 */
export function useConfig(): ConfigContextValue {
  const context = useContext(ConfigContext);
  const detectedMobile = useUserAgentIsMobile();
  const detectedLanguage = useDetectLanguage();

  if (context) {
    return context;
  }

  return {
    isMobile: detectedMobile,
    language: detectedLanguage,
    fallbackLanguage: DEFAULT_FALLBACK_LANGUAGE,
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
