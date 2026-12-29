import { ConfigProvider, type ConfigProviderProps } from 'antd';
import { useContext, useSyncExternalStore } from 'react';
import type { I18nLanguage } from './i18n/languages';
import { readNavigatorLanguage, resolveLanguage } from './language';

function subscribeLanguage(onStoreChange: () => void): () => void {
  window.addEventListener('languagechange', onStoreChange);
  return () => {
    window.removeEventListener('languagechange', onStoreChange);
  };
}

function getBrowserLanguage(): string | undefined {
  return readNavigatorLanguage();
}

function getServerBrowserLanguage(): undefined {
  return undefined;
}

/** 解析当前语言：显式传入、antd locale、浏览器语言，最终回退 `fallbackLanguage`。 */
export function useDetectLanguage(
  language?: string,
  fallbackLanguage?: string,
  locale?: ConfigProviderProps['locale'],
): I18nLanguage {
  const config = useContext(ConfigProvider.ConfigContext);
  const browserLanguage = useSyncExternalStore(
    subscribeLanguage,
    getBrowserLanguage,
    getServerBrowserLanguage,
  );

  return resolveLanguage({
    language,
    antdLocale: locale?.locale ?? config.locale?.locale,
    browserLanguage,
    fallbackLanguage,
  });
}
