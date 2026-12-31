import { InlineStyle } from '@antd-ui/config-provider';
import { theme, Upload } from 'antd';
import type { CSSProperties, FC } from 'react';
import { useEffect, useMemo } from 'react';
import { CropUploadInterceptor } from './crop-upload-interceptor';
import {
  createCropUploadFieldTokenStyle,
  cropUploadFieldCss,
  ensureCropUploadFieldStyles,
  STYLE_ID,
} from './field-styles';
import { resolvePreviewSize } from './preview-size';
import { CropUploadTriggerContent } from './trigger-content';
import type { CropUploadTriggerProps } from './types';
import { useCropUploadField } from './use-crop-upload-field';

const LIST_IGNORE = Upload.LIST_IGNORE;

/** 选文件入口。内部包装 `Upload` 并打开裁剪层。 */
export const CropUploadTrigger: FC<CropUploadTriggerProps> = (props) => {
  const field = useCropUploadField();
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadFieldTokenStyle(token), [token]);
  const variant = props.variant ?? 'button';
  const disabled = field.disabled || field.uploading;
  const listMode = field.maxCount > 1;
  const multiple = field.multiple;
  const reachedLimit = field.values.length >= field.maxCount;
  const replaceSingle = field.maxCount === 1;
  const remaining = replaceSingle ? 1 : Math.max(0, field.maxCount - field.values.length);
  const cardLike = variant === 'card' || variant === 'circle';
  const previewSize = resolvePreviewSize({
    width: field.previewWidth,
    height: field.previewHeight,
  });
  const beforeUpload = (file: File, fileList: File[]) => {
    const index = fileList.indexOf(file);
    if (index >= remaining) return LIST_IGNORE;
    return true;
  };
  const trigger = props.children ?? (
    <CropUploadTriggerContent variant={variant} disabled={disabled} />
  );
  const className = [
    props.className,
    cardLike ? 'antd-ui-crop-upload-select-card' : '',
    variant === 'circle' ? 'antd-ui-crop-upload-select-circle' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const wrapStyle = cardLike
    ? ({
        ...tokenStyle,
        '--antd-ui-crop-upload-preview-width': `${previewSize.width}px`,
        '--antd-ui-crop-upload-preview-height': `${previewSize.height}px`,
      } as CSSProperties)
    : undefined;

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  if (listMode && reachedLimit) {
    return <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />;
  }

  const uploadNode =
    variant === 'dragger' ? (
      <Upload.Dragger
        id={field.id}
        accept={field.accept}
        multiple={multiple}
        maxCount={replaceSingle ? undefined : field.maxCount}
        fileList={[]}
        disabled={disabled}
        showUploadList={false}
        className={className}
        style={props.style}
        beforeUpload={beforeUpload}
      >
        {trigger}
      </Upload.Dragger>
    ) : (
      <Upload
        id={field.id}
        accept={field.accept}
        multiple={multiple}
        maxCount={replaceSingle ? undefined : field.maxCount}
        fileList={[]}
        disabled={disabled}
        showUploadList={false}
        className={className}
        style={props.style}
        beforeUpload={beforeUpload}
      >
        {trigger}
      </Upload>
    );

  const upload = (
    <CropUploadInterceptor {...field.cropUploadProps} onCropped={field.onCropped}>
      {uploadNode}
    </CropUploadInterceptor>
  );

  if (!cardLike) {
    return (
      <>
        <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
        {upload}
      </>
    );
  }

  return (
    <span className="antd-ui-crop-upload-select-wrap" style={wrapStyle}>
      <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
      {upload}
    </span>
  );
};
