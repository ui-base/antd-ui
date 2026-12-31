import { InlineStyle, useTranslate } from '@antd-ui/config-provider';
import { App, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { Children, cloneElement, useEffect, useRef, useState } from 'react';
import type { FC, ReactElement, ReactNode } from 'react';
import type { Area } from 'react-easy-crop';
import { CropDialog } from './crop-dialog';
import { cropImageFile } from './crop-image';
import { isAcceptedFile, resolveAccept } from './formats';
import { i18n } from './i18n/index';
import { cropUploadCss, ensureCropUploadStyles, STYLE_ID } from './styles';
import type { CropShape, CropUploadSemanticName } from './types';
import type { CSSProperties } from 'react';

/** 内部拦截器 props。包装 `Upload` 并打开裁剪层。 */
export type CropUploadInterceptorProps = {
  children: ReactElement<UploadProps>;
  aspect?: number;
  quality?: number;
  cropShape?: CropShape;
  zoomSlider?: boolean;
  minZoom?: number;
  maxZoom?: number;
  maxSize?: number;
  maxFileSize?: number;
  beforeCrop?: (file: File) => boolean | Promise<boolean>;
  onCropped: (file: File) => void | boolean | Promise<void | boolean>;
  onError?: (error: Error) => void;
  accept?: string;
  classNames?: Partial<Record<CropUploadSemanticName, string>>;
  styles?: Partial<Record<CropUploadSemanticName, CSSProperties>>;
  title?: ReactNode;
  okText?: ReactNode;
  cancelText?: ReactNode;
};

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return `${Number.isInteger(kb) ? kb : kb.toFixed(1)} KB`;
  }
  const mb = bytes / (1024 * 1024);
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

/**
 * 拦截选文件并打开裁剪层。多选时按选择顺序逐张裁剪。
 */
export const CropUploadInterceptor: FC<CropUploadInterceptorProps> = (props) => {
  const translate = useTranslate(i18n);
  const { message } = App.useApp();

  const aspect = props.aspect ?? 1;
  const quality = props.quality ?? 0.9;
  const cropShape = props.cropShape ?? 'rect';
  const zoomSlider = props.zoomSlider ?? true;
  const minZoom = props.minZoom ?? 1;
  const maxZoom = props.maxZoom ?? 3;
  const accept = resolveAccept({ accept: props.accept });

  const sourceRef = useRef<File | null>(null);
  const imageSrcRef = useRef('');
  const areaRef = useRef<Area | null>(null);
  const queueRef = useRef<File[]>([]);
  const busyRef = useRef(false);
  const confirmingRef = useRef(false);
  const confirmSessionRef = useRef(0);
  const enqueueChainRef = useRef(Promise.resolve());

  const [open, setOpen] = useState(false);
  const [cropKey, setCropKey] = useState(0);
  const [imageSrc, setImageSrc] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    ensureCropUploadStyles();
  }, []);

  useEffect(() => {
    return () => {
      if (imageSrcRef.current) URL.revokeObjectURL(imageSrcRef.current);
    };
  }, []);

  const emitError = (error: unknown, text?: string) => {
    const next = toError(error);
    props.onError?.(next);
    void message.error(text ?? translate('failed'));
  };

  const resetView = (src = '') => {
    if (imageSrcRef.current) URL.revokeObjectURL(imageSrcRef.current);
    imageSrcRef.current = src;
    areaRef.current = null;
    setImageSrc(src);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setArea(null);
  };

  const close = () => {
    setOpen(false);
    resetView();
  };

  const allowCrop = async (file: File) => {
    if (!props.beforeCrop) return true;
    try {
      return await props.beforeCrop(file);
    } catch {
      return false;
    }
  };

  const startNext = () => {
    const next = queueRef.current.shift();
    if (!next) {
      busyRef.current = false;
      sourceRef.current = null;
      close();
      return;
    }

    busyRef.current = true;
    sourceRef.current = next;
    setCropKey((current) => current + 1);
    resetView(URL.createObjectURL(next));
    setOpen(true);
  };

  const enqueueFile = (file: File) => {
    enqueueChainRef.current = enqueueChainRef.current
      .then(async () => {
        const allowed = await allowCrop(file);
        if (!allowed) return;
        queueRef.current.push(file);
        if (!busyRef.current) startNext();
      })
      .catch(() => {
        // 单张拦截失败时继续处理后续文件。
      });
  };

  const handleCancel = () => {
    if (confirmingRef.current) {
      return;
    }
    confirmSessionRef.current += 1;
    startNext();
  };

  const handleOk = async () => {
    if (confirmingRef.current) {
      return;
    }
    const source = sourceRef.current;
    const cropArea = areaRef.current;
    const src = imageSrcRef.current;
    if (!source || !cropArea || !src) {
      emitError(new Error(translate('failed')));
      return;
    }

    const session = confirmSessionRef.current;
    confirmingRef.current = true;
    setConfirming(true);
    try {
      let cropped: File;
      try {
        cropped = await cropImageFile(src, cropArea, source, quality, props.maxSize);
      } catch (error) {
        emitError(error);
        return;
      }

      if (props.maxFileSize != null && cropped.size > props.maxFileSize) {
        const text = translate('maxFileSize', {
          size: formatFileSize(props.maxFileSize),
        });
        emitError(new Error(text), text);
        return;
      }

      try {
        const croppedResult = await props.onCropped(cropped);
        if (croppedResult === false) {
          return;
        }
      } catch (error) {
        emitError(error);
        return;
      }

      if (session !== confirmSessionRef.current) {
        return;
      }
      startNext();
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }
  };

  const upload = Children.only(props.children);
  const childBeforeUpload = upload.props.beforeUpload;

  return (
    <>
      <InlineStyle id={STYLE_ID} css={cropUploadCss} />
      {cloneElement(upload, {
        accept: upload.props.accept || accept,
        beforeUpload: async (file, fileList) => {
          if (childBeforeUpload) {
            const result = await childBeforeUpload(file, fileList);
            if (result === false || result === Upload.LIST_IGNORE) {
              return result;
            }
          }
          if (!isAcceptedFile(file, accept)) {
            emitError(new Error(translate('invalidType')), translate('invalidType'));
            return Upload.LIST_IGNORE;
          }
          enqueueFile(file);
          return Upload.LIST_IGNORE;
        },
      })}
      <CropDialog
        open={open}
        cropKey={cropKey}
        imageSrc={imageSrc}
        crop={crop}
        zoom={zoom}
        areaReady={!!area}
        confirming={confirming}
        aspect={aspect}
        cropShape={cropShape}
        zoomSlider={zoomSlider}
        minZoom={minZoom}
        maxZoom={maxZoom}
        title={props.title}
        okText={props.okText}
        cancelText={props.cancelText}
        className={props.classNames?.dialog}
        cropperClassName={props.classNames?.cropper}
        zoomClassName={props.classNames?.zoom}
        dialogStyle={props.styles?.dialog}
        cropperStyle={props.styles?.cropper}
        zoomStyle={props.styles?.zoom}
        onCropChange={setCrop}
        onZoomChange={setZoom}
        onCropComplete={(next) => {
          areaRef.current = next;
          setArea(next);
        }}
        onCancel={handleCancel}
        onOk={() => {
          void handleOk();
        }}
      />
    </>
  );
};
