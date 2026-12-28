import { ConfigProvider } from 'antd';
import { useContext } from 'react';
import type { I18nLanguage } from './i18n/languages.ts';
import { resolveLanguage } from './language.ts';

/** 解析当前语言：显式传入、antd locale、浏览器语言。 */
export function useDetectLanguage(language?: string): I18nLanguage {
  const config = useContext(ConfigProvider.ConfigContext);
  return resolveLanguage({
    language,
    antdLocale: config.locale?.locale,
  });
}
