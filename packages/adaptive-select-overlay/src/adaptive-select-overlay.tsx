import { AdaptiveDrawer } from '@antd-ui/adaptive-drawer';
import { ConfigProvider, theme } from 'antd';
import { useContext, useEffect, useMemo } from 'react';
import type { FC, ReactNode } from 'react';
import {
  adaptiveSelectOverlayCss,
  createAdaptiveSelectOverlayTokenStyle,
  ensureAdaptiveSelectOverlayStyles,
  STYLE_ID,
} from './styles';
import type { OwnProps } from './types';

function readLocaleText(localeText: ReactNode | undefined, fallback: string): ReactNode {
  return localeText ?? fallback;
}

/** H5 选择确认层：取消 / 标题 / 确定，底部留安全区。最高高度含标题栏，默认 70dvh。 */
export const AdaptiveSelectOverlay: FC<OwnProps> = (props) => {
  const { locale, csp } = useContext(ConfigProvider.ConfigContext);
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createAdaptiveSelectOverlayTokenStyle(token), [token]);
  const cancelText =
    props.cancelText ?? readLocaleText(locale?.Modal?.cancelText, '取消');
  const okText = props.okText ?? readLocaleText(locale?.Modal?.okText, '确定');

  useEffect(() => {
    ensureAdaptiveSelectOverlayStyles();
  }, []);

  return (
    <>
      <style id={STYLE_ID} data-antd-ui-style={STYLE_ID} nonce={csp?.nonce}>
        {adaptiveSelectOverlayCss}
      </style>
      <AdaptiveDrawer
        className={['antd-ui-adaptive-select-overlay', props.className]
          .filter(Boolean)
          .join(' ')}
        placement="bottom"
        size="auto"
        maxHeight={props.maxHeight ?? '70dvh'}
        open={props.open}
        onClose={props.onClose}
        closeIcon={null}
        destroyOnHidden
        mask={props.mask ?? { closable: true }}
        styles={{
          body: {
            paddingTop: 0,
            paddingRight: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            ...tokenStyle,
            ...props.styles?.body,
          },
          header: { display: 'none' },
        }}
      >
        <div className="antd-ui-adaptive-select-overlay-toolbar">
          <div className="antd-ui-adaptive-select-overlay-side antd-ui-adaptive-select-overlay-side-start">
            <button
              type="button"
              className="antd-ui-adaptive-select-overlay-cancel"
              onClick={props.onClose}
            >
              {cancelText}
            </button>
            {/* 左右两侧都占上取消和确定的宽度，标题才能相对整栏居中。 */}
            <span className="antd-ui-adaptive-select-overlay-balance" aria-hidden>
              {okText}
            </span>
          </div>
          <div className="antd-ui-adaptive-select-overlay-title">{props.title}</div>
          <div className="antd-ui-adaptive-select-overlay-side antd-ui-adaptive-select-overlay-side-end">
            <span className="antd-ui-adaptive-select-overlay-balance" aria-hidden>
              {cancelText}
            </span>
            <button
              type="button"
              className="antd-ui-adaptive-select-overlay-ok"
              disabled={props.okDisabled}
              onClick={props.onOk}
            >
              {okText}
            </button>
          </div>
        </div>
        {props.children}
      </AdaptiveDrawer>
    </>
  );
};
