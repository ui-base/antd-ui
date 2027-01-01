'use client';

export { ConfigProvider } from './config-provider';
export { InlineStyle } from './inline-style';
export { mergeAmountConfig } from './amount';
export type { AmountConfig } from './amount';
export type { ScrollViewConfig, ScrollViewShowScrollbar } from './scrollview';
export { useConfig, useIsMobile, useLanguage } from './use-config';
export { createI18n, translateWithFallback } from './i18n/create-i18n';
export {
  I18N_LANGUAGES,
  resolveI18nLanguage,
  resolveI18nLocaleFile,
} from './i18n/languages';
export { I18n } from '@i18nx/react';
export { useTranslate } from './use-translate';
export type { ConfigContextValue, OwnProps } from './types';
export type { I18nMessageTree, PackageI18n } from './i18n/create-i18n';
export type { I18nLanguage } from './i18n/languages';
export type {
  ComponentConfig,
  NoticeSemanticName,
  NoticeStyleConfig,
  SemanticClassNames,
  SemanticStyles,
} from './style';
