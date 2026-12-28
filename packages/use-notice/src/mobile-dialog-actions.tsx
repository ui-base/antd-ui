import type { NoticeStyleConfig } from '@antd-ui/config-provider';
import type { CSSProperties, FC, ReactNode } from 'react';
import { pickSemanticClass, pickSemanticStyle } from './semantic.ts';
import type { NoticeType } from './types.ts';

export type OwnProps = {
  mode: 'alert' | 'confirm';
  type?: NoticeType;
  okText: ReactNode;
  cancelText: ReactNode;
  classNames?: NoticeStyleConfig['classNames'];
  styles?: NoticeStyleConfig['styles'];
  onOk: () => void | Promise<void>;
  onCancel: () => void | Promise<void>;
};

function resolveActionClass(type?: NoticeType): string {
  if (type === 'error') {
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

/** 移动端对话框底部操作按钮。 */
export const MobileDialogActions: FC<OwnProps> = (props) => {
  const okStyle: CSSProperties | undefined = props.styles?.okButton;
  const cancelStyle: CSSProperties | undefined = props.styles?.cancelButton;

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
          onClick={() => {
            void props.onCancel();
          }}
        >
          {props.cancelText}
        </button>
      )}
      <button
        type="button"
        className={mergeClassName(
          resolveActionClass(props.type),
          props.classNames?.okButton,
        )}
        style={okStyle}
        onClick={() => {
          void props.onOk();
        }}
      >
        {props.okText}
      </button>
    </div>
  );
};
