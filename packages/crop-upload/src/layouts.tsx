import { InlineStyle, useTranslate } from '@antd-ui/config-provider';
import { DeleteOutlined } from '@ant-design/icons';
import { theme } from 'antd';
import { useEffect, useMemo } from 'react';
import type { FC, MouseEvent } from 'react';
import { CropUploadPreview } from './crop-upload-preview';
import { CropUploadTrigger } from './crop-upload-trigger';
import {
  createCropUploadFieldTokenStyle,
  cropUploadFieldCss,
  ensureCropUploadFieldStyles,
  STYLE_ID as FIELD_STYLE_ID,
} from './field-styles';
import { canRemoveCount } from './count';
import { i18n } from './i18n/index';
import type { CropShape, CropUploadPreset } from './types';
import { useCropUploadField } from './use-crop-upload-field';

/** 预览缩略图。PC 悬停显示删除，H5 删除在右上角垃圾桶按钮。 */
const PictureThumb: FC<{ index: number; shape?: CropShape }> = (props) => {
  const field = useCropUploadField();
  const translate = useTranslate(i18n);
  const showRemove =
    field.showRemove &&
    !field.disabled &&
    !field.isMobile &&
    canRemoveCount(field.values.length, field.minCount);

  const handleRemove = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    field.remove(props.index);
  };

  return (
    <span className="antd-ui-crop-upload-thumb">
      <CropUploadPreview index={props.index} shape={props.shape} />
      {showRemove ? (
        <button
          type="button"
          className="antd-ui-crop-upload-thumb-remove"
          aria-label={translate('remove')}
          onClick={handleRemove}
        >
          <DeleteOutlined aria-hidden />
        </button>
      ) : null}
    </span>
  );
};

const PictureListLayout: FC<{ variant: 'card' | 'circle' }> = (props) => {
  const field = useCropUploadField();
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadFieldTokenStyle(token), [token]);
  const reachedLimit = field.values.length >= field.maxCount;
  const hideTrigger = field.maxCount > 1 && reachedLimit;
  const shape = props.variant === 'circle' ? 'round' : field.cropShape;

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  return (
    <div className="antd-ui-crop-upload-field-card" style={tokenStyle}>
      <InlineStyle id={FIELD_STYLE_ID} css={cropUploadFieldCss} />
      {field.values.map((url, index) => (
        <PictureThumb key={`${index}-${url}`} index={index} shape={shape} />
      ))}
      {hideTrigger ? null : <CropUploadTrigger variant={props.variant} />}
    </div>
  );
};

const CardLayout: FC = () => {
  return <PictureListLayout variant="card" />;
};

const CircleLayout: FC = () => {
  return <PictureListLayout variant="circle" />;
};

const DraggerLayout: FC = () => {
  const field = useCropUploadField();
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadFieldTokenStyle(token), [token]);
  const reachedLimit = field.values.length >= field.maxCount;
  const hideTrigger = field.maxCount > 1 && reachedLimit;

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  return (
    <div className="antd-ui-crop-upload-field-dragger" style={tokenStyle}>
      <InlineStyle id={FIELD_STYLE_ID} css={cropUploadFieldCss} />
      {field.values.length > 0 ? (
        <div className="antd-ui-crop-upload-field-dragger-list">
          {field.values.map((url, index) => (
            <PictureThumb key={`${index}-${url}`} index={index} />
          ))}
        </div>
      ) : null}
      {hideTrigger ? null : <CropUploadTrigger variant="dragger" />}
    </div>
  );
};

const ButtonLayout: FC = () => {
  const field = useCropUploadField();
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadFieldTokenStyle(token), [token]);
  const reachedLimit = field.values.length >= field.maxCount;
  const hideTrigger = field.maxCount > 1 && reachedLimit;

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  return (
    <div className="antd-ui-crop-upload-field-button" style={tokenStyle}>
      <InlineStyle id={FIELD_STYLE_ID} css={cropUploadFieldCss} />
      {field.values.map((url, index) => (
        <PictureThumb key={`${index}-${url}`} index={index} />
      ))}
      {hideTrigger ? null : <CropUploadTrigger />}
    </div>
  );
};

/** 按内置展示渲染字段。 */
export const CropUploadLayoutView: FC<{ preset: CropUploadPreset }> = (props) => {
  if (props.preset === 'circle') return <CircleLayout />;
  if (props.preset === 'dragger') return <DraggerLayout />;
  if (props.preset === 'button') return <ButtonLayout />;
  return <CardLayout />;
};
