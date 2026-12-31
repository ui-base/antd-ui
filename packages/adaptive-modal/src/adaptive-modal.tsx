import { InlineStyle, useIsMobile } from '@antd-ui/config-provider';
import { usePageLock } from '@antd-ui/use-page-lock';
import { Button, ConfigProvider, Drawer, Modal, theme } from 'antd';
import { useContext, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FC, ReactNode } from 'react';
import {
  adaptiveModalCss,
  createAdaptiveModalMaxHeightStyle,
  createAdaptiveModalTokenStyle,
  ensureAdaptiveModalStyles,
  STYLE_ID,
} from './styles';
import type { AdaptiveModalSemanticName, OwnProps } from './types';

function readLocaleText(localeText: ReactNode | undefined, fallback: string): ReactNode {
  return localeText ?? fallback;
}

function isThenable(value: unknown): value is Promise<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function mergeClassName(...parts: Array<string | undefined>): string | undefined {
  const value = parts.filter(Boolean).join(' ');
  return value || undefined;
}

function pickClassNames(
  classNames: OwnProps['classNames'],
  names: AdaptiveModalSemanticName[],
): OwnProps['classNames'] {
  if (!classNames) {
    return undefined;
  }
  const next: OwnProps['classNames'] = {};
  for (const name of names) {
    if (classNames[name]) {
      next[name] = classNames[name];
    }
  }
  return next;
}

function pickStyles(
  styles: OwnProps['styles'],
  names: AdaptiveModalSemanticName[],
): OwnProps['styles'] {
  if (!styles) {
    return undefined;
  }
  const next: OwnProps['styles'] = {};
  for (const name of names) {
    if (styles[name]) {
      next[name] = styles[name];
    }
  }
  return next;
}

const MODAL_SEMANTIC: AdaptiveModalSemanticName[] = [
  'root',
  'header',
  'title',
  'body',
  'footer',
  'wrapper',
  'mask',
  'close',
];

const DRAWER_SEMANTIC: AdaptiveModalSemanticName[] = [
  'root',
  'header',
  'title',
  'body',
  'footer',
  'wrapper',
  'mask',
  'close',
];

/**
 * 响应式弹窗。PC 使用 antd Modal，H5 使用底部 Drawer。
 * 跟随 `@antd-ui/config-provider` 的 `isMobile`。
 */
export const AdaptiveModal: FC<OwnProps> = (props) => {
  const isMobile = useIsMobile();
  const { locale } = useContext(ConfigProvider.ConfigContext);
  const { token } = theme.useToken();
  const [pending, setPending] = useState(false);
  const open = props.open ?? false;
  const destroyOnHidden = props.destroyOnHidden ?? true;
  const mask =
    props.maskClosable === undefined ? undefined : { closable: props.maskClosable };
  const loading = props.confirmLoading ?? pending;
  const defaultOkText = readLocaleText(locale?.Modal?.okText, '确定');
  const okText = props.okText ?? defaultOkText;
  const tokenStyle = useMemo(() => createAdaptiveModalTokenStyle(token), [token]);
  const maxHeightStyle = useMemo(
    () => createAdaptiveModalMaxHeightStyle(props.maxHeight),
    [props.maxHeight],
  );
  const hasDefaultFooter = props.footer === undefined && props.onOk != null;
  const modalFooter =
    props.footer !== undefined ? props.footer : hasDefaultFooter ? undefined : null;
  const drawerFooter =
    props.footer !== undefined ? (
      props.footer
    ) : hasDefaultFooter ? (
      <Button
        type="primary"
        block
        {...props.okButtonProps}
        loading={loading}
        onClick={() => {
          void handleOk();
        }}
      >
        {okText}
      </Button>
    ) : null;

  useEffect(() => {
    ensureAdaptiveModalStyles();
  }, []);

  usePageLock(isMobile && open);

  async function handleOk() {
    if (!props.onOk) {
      return;
    }
    const result = props.onOk();
    if (!isThenable(result)) {
      return;
    }
    setPending(true);
    try {
      await result;
    } catch {
      // 保存失败时保持弹窗打开，避免未处理的 Promise 拒绝。
    } finally {
      setPending(false);
    }
  }

  if (isMobile) {
    const drawerClassNames = pickClassNames(props.classNames, DRAWER_SEMANTIC);
    const drawerStyles = pickStyles(props.styles, DRAWER_SEMANTIC);
    return (
      <>
        <InlineStyle id={STYLE_ID} css={adaptiveModalCss} />
        <Drawer
          className={mergeClassName('antd-ui-adaptive-modal', props.className)}
          title={props.title}
          placement="bottom"
          size="auto"
          open={open}
          onClose={() => {
            props.onCancel?.();
          }}
          closable={{ placement: 'end' }}
          destroyOnHidden={destroyOnHidden}
          mask={mask}
          push={false}
          footer={drawerFooter}
          classNames={{
            ...drawerClassNames,
            wrapper: mergeClassName(
              'antd-ui-adaptive-modal-wrapper',
              drawerClassNames?.wrapper,
            ),
          }}
          styles={{
            ...drawerStyles,
            wrapper: {
              ...tokenStyle,
              ...maxHeightStyle,
              ...drawerStyles?.wrapper,
            } as CSSProperties,
            body: {
              ...drawerStyles?.body,
            },
          }}
        >
          {props.children}
        </Drawer>
      </>
    );
  }

  const modalStyles = pickStyles(props.styles, MODAL_SEMANTIC);

  return (
    <>
      <InlineStyle id={STYLE_ID} css={adaptiveModalCss} />
      <Modal
        open={open}
        title={props.title}
        onCancel={() => {
          props.onCancel?.();
        }}
        onOk={() => {
          void handleOk();
        }}
        okText={okText}
        cancelText={props.cancelText}
        confirmLoading={loading}
        okButtonProps={props.okButtonProps}
        cancelButtonProps={props.cancelButtonProps}
        width={props.width ?? 400}
        centered={props.centered ?? false}
        destroyOnHidden={destroyOnHidden}
        mask={mask}
        className={mergeClassName('antd-ui-adaptive-modal', props.className)}
        classNames={pickClassNames(props.classNames, MODAL_SEMANTIC)}
        styles={{
          ...modalStyles,
          root: {
            ...tokenStyle,
            ...modalStyles?.root,
          },
        }}
        footer={modalFooter}
      >
        {props.children}
      </Modal>
    </>
  );
};
