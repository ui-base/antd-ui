import { ConfigProvider } from 'antd';
import { useContext, useSyncExternalStore } from 'react';
import type { I18nLanguage } from './i18n/languages.ts';
import { readNavigatorLanguage, resolveLanguage } from './language.ts';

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

/** 解析当前语言：显式传入、antd locale、浏览器语言。 */
export function useDetectLanguage(language?: string): I18nLanguage {
  const config = useContext(ConfigProvider.ConfigContext);
  const browserLanguage = useSyncExternalStore(
    subscribeLanguage,
    getBrowserLanguage,
    getServerBrowserLanguage,
  );

  return resolveLanguage({
    language,
    antdLocale: config.locale?.locale,
    browserLanguage,
  });
}
