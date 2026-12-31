import { I18n, useTranslate as useI18nTranslate } from '@i18nx/react';
import { useCallback, useContext } from 'react';
import { translateWithFallback } from './i18n/create-i18n';
import { useConfig } from './use-config';

/** 按当前 `ConfigProvider` 语言读取文案。缺文案时回退 `fallbackLanguage`。 */
export function useTranslate<
  Resources extends Record<string, object>,
  Languages extends string & keyof Resources,
  DefaultLanguage extends Languages,
>(i18n: I18n<Resources, Languages, DefaultLanguage>) {
  const language = useContext(I18n.Context);
  const { fallbackLanguage } = useConfig();
  const translate = useI18nTranslate(i18n);

  return useCallback(
    ((key, ...rest) => {
      const [params] = rest;
      return translateWithFallback(
        i18n,
        key,
        params as Record<string, unknown> | undefined,
        language,
        fallbackLanguage,
      );
    }) as typeof translate,
    [fallbackLanguage, i18n, language, translate],
  );
}
