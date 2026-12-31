import { AdaptiveSelectOverlay } from '@antd-ui/adaptive-select-overlay';
import { InlineStyle, useIsMobile, useTranslate } from '@antd-ui/config-provider';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { Modal, Slider, theme } from 'antd';
import { useEffect, useMemo } from 'react';
import type { CSSProperties, FC, ReactNode } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { i18n } from './i18n/index';
import {
  createCropUploadTokenStyle,
  cropUploadCss,
  ensureCropUploadStyles,
  STYLE_ID,
} from './styles';
import type { CropShape } from './types';

const ZOOM_STEP = 0.1;

export type CropDialogProps = {
  open: boolean;
  /** 每张待裁剪文件递增，用于切换图片时重置裁剪器。 */
  cropKey?: number;
  imageSrc: string;
  crop: { x: number; y: number };
  zoom: number;
  areaReady: boolean;
  confirming: boolean;
  aspect: number;
  cropShape: CropShape;
  zoomSlider: boolean;
  minZoom: number;
  maxZoom: number;
  title?: ReactNode;
  okText?: ReactNode;
  cancelText?: ReactNode;
  className?: string;
  cropperClassName?: string;
  zoomClassName?: string;
  cropperStyle?: CSSProperties;
  zoomStyle?: CSSProperties;
  dialogStyle?: CSSProperties;
  onCropChange: (crop: { x: number; y: number }) => void;
  onZoomChange: (zoom: number) => void;
  onCropComplete: (area: Area) => void;
  onCancel: () => void;
  onOk: () => void;
};

const CropDialogBody: FC<CropDialogProps> = (props) => {
  const translate = useTranslate(i18n);
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createCropUploadTokenStyle(token), [token]);
  const isMobile = useIsMobile();

  useEffect(() => {
    ensureCropUploadStyles();
  }, []);

  return (
    <div
      className={[
        'antd-ui-crop-upload-dialog-body',
        isMobile ? 'antd-ui-crop-upload-dialog-mobile' : '',
        props.className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...tokenStyle, ...props.dialogStyle }}
    >
      <InlineStyle id={STYLE_ID} css={cropUploadCss} />
      <div
        className={['antd-ui-crop-upload-cropper', props.cropperClassName]
          .filter(Boolean)
          .join(' ')}
        style={props.cropperStyle}
      >
        {props.imageSrc ? (
          <Cropper
            key={props.cropKey ?? props.imageSrc}
            image={props.imageSrc}
            crop={props.crop}
            zoom={props.zoom}
            aspect={props.aspect}
            minZoom={props.minZoom}
            maxZoom={props.maxZoom}
            cropShape={props.cropShape}
            zoomWithScroll={props.zoomSlider}
            objectFit="contain"
            onCropChange={props.onCropChange}
            onZoomChange={props.onZoomChange}
            onCropComplete={(_, next) => {
              props.onCropComplete(next);
            }}
          />
        ) : null}
      </div>
      {props.zoomSlider ? (
        <div
          className={['antd-ui-crop-upload-zoom', props.zoomClassName]
            .filter(Boolean)
            .join(' ')}
          style={props.zoomStyle}
        >
          <button
            type="button"
            className="antd-ui-crop-upload-zoom-btn"
            aria-label={translate('zoomOut')}
            disabled={props.zoom - ZOOM_STEP < props.minZoom}
            onClick={() => props.onZoomChange(+(props.zoom - ZOOM_STEP).toFixed(1))}
          >
            <MinusOutlined aria-hidden />
          </button>
          <Slider
            className="antd-ui-crop-upload-slider"
            min={props.minZoom}
            max={props.maxZoom}
            step={ZOOM_STEP}
            value={props.zoom}
            tooltip={{ formatter: null }}
            onChange={props.onZoomChange}
          />
          <button
            type="button"
            className="antd-ui-crop-upload-zoom-btn"
            aria-label={translate('zoomIn')}
            disabled={props.zoom + ZOOM_STEP > props.maxZoom}
            onClick={() => props.onZoomChange(+(props.zoom + ZOOM_STEP).toFixed(1))}
          >
            <PlusOutlined aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
};

/** 裁剪弹层：PC 使用 Modal，H5 使用底部抽屉，支持手势缩放。 */
export const CropDialog: FC<CropDialogProps> = (props) => {
  const isMobile = useIsMobile();
  const translate = useTranslate(i18n);
  const title = props.title ?? translate('title');

  if (isMobile) {
    return (
      <AdaptiveSelectOverlay
        open={props.open}
        title={title}
        okText={props.okText}
        cancelText={props.cancelText}
        maxHeight="90dvh"
        mask={{ closable: false }}
        okDisabled={!props.areaReady || props.confirming}
        onClose={() => {
          if (!props.confirming) props.onCancel();
        }}
        onOk={() => {
          if (!props.areaReady || props.confirming) return;
          props.onOk();
        }}
      >
        <CropDialogBody {...props} />
      </AdaptiveSelectOverlay>
    );
  }

  return (
    <Modal
      open={props.open}
      title={title}
      width={520}
      confirmLoading={props.confirming}
      okText={props.okText}
      cancelText={props.cancelText}
      okButtonProps={{ disabled: !props.areaReady }}
      cancelButtonProps={{ disabled: props.confirming }}
      mask={{ closable: false }}
      destroyOnHidden
      onCancel={() => {
        if (!props.confirming) props.onCancel();
      }}
      onOk={() => {
        if (!props.areaReady || props.confirming) return;
        props.onOk();
      }}
    >
      <CropDialogBody {...props} />
    </Modal>
  );
};
