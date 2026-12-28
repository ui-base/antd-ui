import { useTranslate as useI18nTranslate } from '@i18nx/react';
import type { I18n } from '@i18nx/react';
import { useCallback, useContext } from 'react';
import { PackVersionContext } from './context.ts';

/**
 * 读取文案。语言包异步就绪后会随 `ConfigProvider` 刷新，
 * `React.memo` 子组件也能拿到新语言。
 */
export function useTranslate<
  Resources extends Record<string, object>,
  Languages extends string & keyof Resources,
  DefaultLanguage extends Languages,
>(i18n: I18n<Resources, Languages, DefaultLanguage>) {
  const packVersion = useContext(PackVersionContext);
  const translate = useI18nTranslate(i18n);
  return useCallback(
    ((key, ...rest) => {
      void packVersion;
      return translate(key, ...rest);
    }) as typeof translate,
    [packVersion, translate],
  );
}
