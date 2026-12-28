import { I18n } from '@i18nx/react';
import { useMemo, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { ConfigContext, PackVersionContext } from './context.ts';
import { ensureI18nLanguage } from './i18n/create-i18n.ts';
import type { OwnProps } from './types.ts';
import { useDetectLanguage } from './use-detect-language.ts';
import { useDetectMobile } from './use-detect-mobile.ts';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.ts';

type I18nBridgeProps = {
  language: string;
  children?: ReactNode;
};

/**
 * 先加载各包语言资源，再写入 `@i18nx/react` 的语言上下文，
 * 供 `useTranslate` / `I18n.Translate` 订阅。
 * 同步语言在 SSR 阶段即可读到对应文案；异步语言加载完成后再刷新一次。
 */
const I18nBridge: FC<I18nBridgeProps> = (props) => {
  const [packVersion, setPackVersion] = useState(0);

  useIsomorphicLayoutEffect(() => {
    let cancelled = false;
    void ensureI18nLanguage(props.language)
      .then(() => {
        if (!cancelled) {
          setPackVersion((value) => value + 1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPackVersion((value) => value + 1);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [props.language]);

  return (
    <PackVersionContext.Provider value={packVersion}>
      <I18n.Context.Provider value={props.language}>
        {props.children}
      </I18n.Context.Provider>
    </PackVersionContext.Provider>
  );
};

/**
 * 共享配置 Provider。自动判断 `isMobile` 与 `language`，
 * 也可通过 props 覆盖，供其它组件与钩子读取。
 */
export const ConfigProvider: FC<OwnProps> = (props) => {
  const detectedMobile = useDetectMobile(props.mobileBreakpoint ?? 768);
  const language = useDetectLanguage(props.language);
  const isMobile = props.isMobile ?? detectedMobile;
  const value = useMemo(
    () => ({
      isMobile,
      language,
      components: props.components,
    }),
    [isMobile, language, props.components],
  );

  return (
    <ConfigContext.Provider value={value}>
      <I18nBridge language={language}>{props.children}</I18nBridge>
    </ConfigContext.Provider>
  );
};
