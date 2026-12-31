import { InlineStyle, useTranslate } from '@antd-ui/config-provider';
import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { theme } from 'antd';
import { useEffect, useMemo } from 'react';
import type { CSSProperties, FC, KeyboardEvent } from 'react';
import {
  createCropUploadFieldTokenStyle,
  cropUploadFieldCss,
  ensureCropUploadFieldStyles,
  STYLE_ID,
} from './field-styles';
import { CropUploadMobileRemove } from './crop-upload-mobile-remove';
import { i18n } from './i18n/index';
import { resolvePreviewSize } from './preview-size';
import type { CropUploadPreviewProps } from './types';
import { useCropUploadField } from './use-crop-upload-field';

function PreviewItem(props: {
  url?: string;
  width: number;
  height: number;
  round: boolean;
  clickable: boolean;
  previewLabel: string;
  className?: string;
  style?: CSSProperties;
  tokenStyle: CSSProperties;
  onPreview?: () => void;
}) {
  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!props.clickable) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      props.onPreview?.();
    }
  };

  return (
    <span
      className={[
        'antd-ui-crop-upload-field-preview',
        props.round ? 'antd-ui-crop-upload-field-preview-round' : '',
        props.clickable ? 'antd-ui-crop-upload-field-preview-clickable' : '',
        props.className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          ...props.tokenStyle,
          width: props.width,
          height: props.height,
          ...props.style,
        } as CSSProperties
      }
      role={props.clickable ? 'button' : undefined}
      tabIndex={props.clickable ? 0 : undefined}
      aria-label={props.clickable ? props.previewLabel : undefined}
      onClick={props.clickable ? props.onPreview : undefined}
      onKeyDown={handleKeyDown}
    >
      {props.url ? <img src={props.url} alt="image" /> : <PlusOutlined aria-hidden />}
      {props.url && props.clickable ? (
        <span className="antd-ui-crop-upload-field-preview-mask" aria-hidden>
          <EyeOutlined aria-hidden />
        </span>
      ) : null}
    </span>
  );
}

/** 展示当前字段图片。无值时显示占位；多张且未指定 `index` 时渲染全部预览。点击图片可打开预览。 */
export const CropUploadPreview: FC<CropUploadPreviewProps> = (props) => {
  const field = useCropUploadField();
  const translate = useTranslate(i18n);
  const previewLabel = translate('preview');
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadFieldTokenStyle(token), [token]);
  const previewSize = resolvePreviewSize({
    width: props.width ?? (props.size == null ? field.previewWidth : undefined),
    height: props.height ?? (props.size == null ? field.previewHeight : undefined),
    size: props.size,
  });
  const shape = props.shape ?? field.cropShape;
  const round = shape === 'round';
  const items =
    props.index == null
      ? field.values.map((url, index) => ({ url, index }))
      : field.values[props.index]
        ? [{ url: field.values[props.index]!, index: props.index }]
        : [];

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  if (items.length > 1) {
    return (
      <span
        className={['antd-ui-crop-upload-field-previews', props.className]
          .filter(Boolean)
          .join(' ')}
        style={{ ...tokenStyle, ...props.style }}
      >
        <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
        {items.map((item) => (
          <span
            key={`${item.index}-${item.url}`}
            className="antd-ui-crop-upload-preview-wrap"
          >
            <PreviewItem
              url={item.url}
              width={previewSize.width}
              height={previewSize.height}
              round={round}
              clickable={field.showPreview}
              previewLabel={previewLabel}
              tokenStyle={tokenStyle}
              onPreview={() => {
                field.openPreview(item.index);
              }}
            />
            {field.isMobile ? <CropUploadMobileRemove index={item.index} /> : null}
          </span>
        ))}
      </span>
    );
  }

  const item = items[0];
  const preview = (
    <PreviewItem
      url={item?.url}
      width={previewSize.width}
      height={previewSize.height}
      round={round}
      clickable={!!item?.url && field.showPreview}
      previewLabel={previewLabel}
      className={props.className}
      style={props.style}
      tokenStyle={tokenStyle}
      onPreview={
        item
          ? () => {
              field.openPreview(item.index);
            }
          : undefined
      }
    />
  );

  if (!field.isMobile || !item?.url) {
    return (
      <>
        <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
        {preview}
      </>
    );
  }

  return (
    <span className="antd-ui-crop-upload-preview-wrap">
      <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
      {preview}
      <CropUploadMobileRemove index={item.index} />
    </span>
  );
};
