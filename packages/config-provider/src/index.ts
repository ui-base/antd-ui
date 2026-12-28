export { ConfigProvider } from './config-provider.tsx';
export { useConfig, useIsMobile, useLanguage } from './use-config.ts';
export { createI18n, ensureI18nLanguage } from './i18n/create-i18n.ts';
export { loadI18nLocale } from './i18n/load-locale.ts';
export {
  I18N_LANGUAGES,
  resolveI18nLanguage,
  resolveI18nLocaleFile,
} from './i18n/languages.ts';
export { I18n } from '@i18nx/react';
export { useTranslate } from './use-translate.ts';
export type { ConfigContextValue, OwnProps } from './types.ts';
export type { I18nMessageTree, PackageI18n } from './i18n/create-i18n.ts';
export type { I18nLanguage } from './i18n/languages.ts';
export type {
  ComponentConfig,
  NoticeSemanticName,
  NoticeStyleConfig,
  SemanticClassNames,
  SemanticStyles,
} from './style.ts';
