import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import { usePageLock } from '@antd-ui/use-page-lock';
import { useRef, useState } from 'react';
import type { CSSProperties, FC, ReactNode } from 'react';
import { pickSemanticClass, pickSemanticStyle } from './semantic';
import type { NoticeType } from './types';

export type OwnProps = {
  mode: 'alert' | 'confirm';
  type?: NoticeType;
  danger?: boolean;
  okText: ReactNode;
  cancelText: ReactNode;
  classNames?: NoticeStyleConfig['classNames'];
  styles?: NoticeStyleConfig['styles'];
  onOk: () => void | Promise<void>;
  onCancel: () => void | Promise<void>;
};

function resolveActionClass(type?: NoticeType, danger?: boolean): string {
  if (danger || type === 'error') {
    return 'antd-ui-notice-action-error';
  }
  if (type === 'warning') {
    return 'antd-ui-notice-action-warning';
  }
  if (type === 'success') {
    return 'antd-ui-notice-action-success';
  }
  return 'antd-ui-notice-action-info';
}

function mergeClassName(...values: Array<string | undefined>): string {
  return values.filter(Boolean).join(' ');
}

/** 移动端对话框底部操作按钮。异步确认期间忽略重复点击。 */
export const MobileDialogActions: FC<OwnProps> = (props) => {
  const okStyle: CSSProperties | undefined = props.styles?.okButton;
  const cancelStyle: CSSProperties | undefined = props.styles?.cancelButton;
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  // 操作栏随弹窗挂载和卸载，锁定范围与弹窗的显示时间一致。
  usePageLock(true);

  const run = async (action: () => void | Promise<void>) => {
    if (pendingRef.current) {
      return;
    }
    pendingRef.current = true;
    setPending(true);
    try {
      await action();
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <div
      className={mergeClassName(
        'antd-ui-notice-actions',
        pickSemanticClass(props.classNames, 'footer', 'actions'),
      )}
      style={pickSemanticStyle(props.styles, 'footer', 'actions')}
    >
      {props.mode === 'confirm' && (
        <button
          type="button"
          className={mergeClassName(
            'antd-ui-notice-action-cancel',
            props.classNames?.cancelButton,
          )}
          style={cancelStyle}
          disabled={pending}
          onClick={() => {
            void run(props.onCancel);
          }}
        >
          {props.cancelText}
        </button>
      )}
      <button
        type="button"
        className={mergeClassName(
          resolveActionClass(props.type, props.danger),
          props.classNames?.okButton,
        )}
        style={okStyle}
        disabled={pending}
        onClick={() => {
          void run(props.onOk);
        }}
      >
        {props.okText}
      </button>
    </div>
  );
};
