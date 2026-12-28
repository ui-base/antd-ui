import { useTranslate } from '@antd-ui/config-provider';
import {
  CameraOutlined,
  InboxOutlined,
  LoadingOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, ConfigProvider } from 'antd';
import { useContext } from 'react';
import type { FC } from 'react';
import { i18n } from './i18n/index.ts';
import type { CropUploadTriggerVariant } from './types.ts';
import { useCropUploadField } from './use-crop-upload-field.ts';

/** 内置触发器内容。卡片显示加号，圆形显示相机，拖拽走 antd 说明结构，按钮显示选择图片。 */
export const CropUploadTriggerContent: FC<{
  variant: CropUploadTriggerVariant;
  disabled?: boolean;
}> = (props) => {
  const field = useCropUploadField();
  const translate = useTranslate(i18n);
  const { getPrefixCls } = useContext(ConfigProvider.ConfigContext);
  const loading = field.uploading;
  const uploadPrefix = getPrefixCls('upload');

  if (props.variant === 'dragger') {
    return (
      <>
        <p className={`${uploadPrefix}-drag-icon`}>
          {loading ? (
            <LoadingOutlined aria-hidden className="antd-ui-crop-upload-spin" />
          ) : (
            <InboxOutlined aria-hidden />
          )}
        </p>
        <p className={`${uploadPrefix}-text`}>{translate('dragTitle')}</p>
        <p className={`${uploadPrefix}-hint`}>{translate('dragHint')}</p>
      </>
    );
  }

  if (props.variant === 'button') {
    return (
      <Button
        disabled={props.disabled}
        loading={loading}
        icon={loading ? undefined : <UploadOutlined aria-hidden />}
      >
        {translate('select')}
      </Button>
    );
  }

  const Icon = props.variant === 'circle' ? CameraOutlined : PlusOutlined;

  return (
    <span className="antd-ui-crop-upload-card-trigger">
      {loading ? (
        <LoadingOutlined aria-hidden className="antd-ui-crop-upload-spin" />
      ) : (
        <Icon aria-hidden className="antd-ui-crop-upload-card-trigger-icon" />
      )}
      <span className="antd-ui-crop-upload-card-trigger-text">{translate('upload')}</span>
    </span>
  );
};
