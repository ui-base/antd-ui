import { ConfigProvider, Drawer, theme } from 'antd';
import { useContext, useEffect, useMemo } from 'react';
import type { CSSProperties, FC, ReactNode } from 'react';
import { createAdaptiveDrawerTokenStyle, ensureAdaptiveDrawerStyles } from './styles.ts';
import type { OwnProps } from './types.ts';
import { usePageLock } from './use-page-lock.ts';

function readLocaleText(localeText: ReactNode | undefined, fallback: string): ReactNode {
  return localeText ?? fallback;
}

function readMaxHeight(maxHeight: string | undefined): {
  value: string;
  fallback: string;
} {
  const value = maxHeight ?? '70dvh';
  return {
    value,
    fallback: value.replace(/dvh$/i, 'vh'),
  };
}

/** H5 底部抽屉壳：取消 / 标题 / 确定，底部留安全区。最高高度含标题栏，默认 70dvh。 */
export const AdaptiveDrawer: FC<OwnProps> = (props) => {
  const { locale } = useContext(ConfigProvider.ConfigContext);
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createAdaptiveDrawerTokenStyle(token), [token]);
  const maxHeight = readMaxHeight(props.maxHeight);

  useEffect(() => {
    ensureAdaptiveDrawerStyles();
  }, []);

  usePageLock(props.open);

  return (
    <Drawer
      className={['antd-ui-adaptive-drawer', props.className].filter(Boolean).join(' ')}
      placement="bottom"
      size="auto"
      open={props.open}
      onClose={props.onClose}
      closeIcon={null}
      destroyOnHidden
      mask={{ closable: props.maskClosable ?? true }}
      styles={{
        wrapper: {
          '--antd-ui-adaptive-drawer-max-height-fallback': maxHeight.fallback,
          '--antd-ui-adaptive-drawer-max-height': maxHeight.value,
        } as CSSProperties,
        body: {
          paddingTop: 0,
          paddingRight: 0,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 0,
          ...tokenStyle,
          ...props.bodyStyle,
        },
        header: { display: 'none' },
      }}
    >
      <div className="antd-ui-adaptive-drawer-toolbar">
        <button
          type="button"
          className="antd-ui-adaptive-drawer-cancel"
          onClick={props.onClose}
        >
          {props.cancelText ?? readLocaleText(locale?.Modal?.cancelText, '取消')}
        </button>
        <div className="antd-ui-adaptive-drawer-title">{props.title}</div>
        <button type="button" className="antd-ui-adaptive-drawer-ok" onClick={props.onOk}>
          {props.okText ?? readLocaleText(locale?.Modal?.okText, '确定')}
        </button>
      </div>
      {props.children}
    </Drawer>
  );
};
