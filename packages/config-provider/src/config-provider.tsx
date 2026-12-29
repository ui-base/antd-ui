import { ConfigProvider as AntdConfigProvider } from 'antd';
import { I18n } from '@i18nx/react';
import { useContext, useEffect, useMemo, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { mergeAmountConfig } from './amount';
import { ConfigContext, PackVersionContext } from './context';
import { ensureI18nLanguage, hasPendingI18nLanguage } from './i18n/create-i18n';
import { normalizeLanguage } from './language';
import { mergeComponentConfig } from './style';
import { MobileAntdHost } from './touch-feedback';
import type { OwnProps } from './types';
import { useDetectLanguage } from './use-detect-language';
import { useDetectMobile } from './use-detect-mobile';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';

type I18nBridgeProps = {
  language: string;
  fallbackLanguage: string;
  children?: ReactNode;
};

/**
 * 先加载各包语言资源，再写入 `@i18nx/react` 的语言上下文，
 * 供 `useTranslate` / `I18n.Translate` 订阅。
 * 同步语言在 SSR 阶段即可读到对应文案；异步语言加载完成后再刷新一次。
 * 语言包已就绪时不再刷新，避免每次挂载都多渲染一轮。
 */
const I18nBridge: FC<I18nBridgeProps> = (props) => {
  const parentVersion = useContext(PackVersionContext);
  const [packVersion, setPackVersion] = useState(0);
  // 在渲染时记录，渲染后、effect 前刚好加载完的语言包也能触发刷新。
  const pending = hasPendingI18nLanguage(props.language, props.fallbackLanguage);

  useIsomorphicLayoutEffect(() => {
    let cancelled = false;
    const shouldRefresh =
      pending || hasPendingI18nLanguage(props.language, props.fallbackLanguage);
    const refresh = () => {
      if (!cancelled && shouldRefresh) {
        setPackVersion((value) => value + 1);
      }
    };
    // 部分语言包加载失败时，其余已加载的仍要刷新。
    void ensureI18nLanguage(props.language, props.fallbackLanguage).then(
      refresh,
      refresh,
    );
    return () => {
      cancelled = true;
    };
  }, [props.language, props.fallbackLanguage]);

  return (
    <PackVersionContext.Provider value={parentVersion + packVersion}>
      <I18n.Context.Provider value={props.language}>
        {props.children}
      </I18n.Context.Provider>
    </PackVersionContext.Provider>
  );
};

/**
 * 共享配置 Provider。透传 antd `ConfigProvider` 参数，并自动判断 `isMobile` 与 `language`。
 * 未配置动画时长时会加快默认动画。H5 时还会抬高字号与控件高度，并启用触屏反馈。
 */
const ConfigProviderRoot: FC<OwnProps> = (props) => {
  const {
    isMobile: isMobileProp,
    language: languageProp,
    fallbackLanguage: fallbackLanguageProp,
    mobileBreakpoint,
    touchFeedback,
    components: componentsProp,
    amount: amountProp,
    children,
    ...antdProps
  } = props;
  const parent = useContext(ConfigContext);
  const ignoredTouchFeedback = parent != null && touchFeedback != null;
  useEffect(() => {
    if (ignoredTouchFeedback) {
      console.warn('[ConfigProvider] touchFeedback 只能在最外层设置，已忽略');
    }
  }, [ignoredTouchFeedback]);
  const detectedMobile = useDetectMobile(mobileBreakpoint ?? 768);
  const fallbackLanguage = normalizeLanguage(
    fallbackLanguageProp,
    parent?.fallbackLanguage,
  );
  const detectedLanguage = useDetectLanguage(
    languageProp,
    fallbackLanguage,
    antdProps.locale,
  );
  const language =
    parent && languageProp == null && antdProps.locale == null
      ? parent.language
      : detectedLanguage;
  const isMobile =
    isMobileProp ??
    (parent && mobileBreakpoint == null ? parent.isMobile : detectedMobile);
  const parentComponents = parent?.components;
  const components = useMemo(
    () => mergeComponentConfig(parentComponents, componentsProp),
    [parentComponents, componentsProp],
  );
  const parentAmount = parent?.amount;
  const hasAmount = parentAmount != null || amountProp != null;
  const { scale, rate, precision, currency } = mergeAmountConfig(
    parentAmount,
    amountProp,
  );
  // 按字段缓存，避免内联对象让所有金额组件重复渲染。
  const amount = useMemo(
    () => (hasAmount ? { scale, rate, precision, currency } : undefined),
    [hasAmount, scale, rate, precision, currency],
  );
  const value = useMemo(
    () => ({
      isMobile,
      language,
      fallbackLanguage,
      components,
      amount,
    }),
    [isMobile, language, fallbackLanguage, components, amount],
  );

  const content = (
    <I18nBridge language={language} fallbackLanguage={fallbackLanguage}>
      {children}
    </I18nBridge>
  );

  return (
    <ConfigContext.Provider value={value}>
      <MobileAntdHost
        isMobile={isMobile}
        root={parent == null}
        touchFeedback={touchFeedback ?? true}
        {...antdProps}
      >
        {content}
      </MobileAntdHost>
    </ConfigContext.Provider>
  );
};

/** 透传 antd `ConfigProvider`，并补上端类型、语言与默认动画时长。 */
export const ConfigProvider: FC<OwnProps> & {
  ConfigContext: typeof AntdConfigProvider.ConfigContext;
  config: typeof AntdConfigProvider.config;
  useConfig: typeof AntdConfigProvider.useConfig;
} = Object.assign(ConfigProviderRoot, {
  ConfigContext: AntdConfigProvider.ConfigContext,
  config: AntdConfigProvider.config,
  useConfig: AntdConfigProvider.useConfig,
});
