import { InlineStyle, useIsMobile } from '@antd-ui/config-provider';
import { Image } from 'antd';
import type { UploadFile } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FC } from 'react';
import { canRemoveCount, fromValues, resolveCountLimits, toValues } from './count';
import { CropUploadFieldContext } from './context';
import {
  cropUploadFieldCss,
  ensureCropUploadFieldStyles,
  STYLE_ID,
} from './field-styles';
import { resolveAccept } from './formats';
import { CropUploadLayoutView } from './layouts';
import type { CropUploadPreset, OwnProps } from './types';

function isBlobUrl(url: string | undefined): url is string {
  return !!url && url.startsWith('blob:');
}

function resolvePreset(props: OwnProps): CropUploadPreset {
  if (props.preset) return props.preset;
  return props.cropShape === 'round' ? 'circle' : 'card';
}

/** 裁剪上传逻辑。展示由内置布局或外部 slot 组合。 */
export const CropUploadControl: FC<OwnProps> = (props) => {
  const accept = resolveAccept({ accept: props.accept, formats: props.formats });
  const cropShape = props.cropShape ?? 'rect';
  const { minCount, maxCount, list } = resolveCountLimits(props.minCount, props.maxCount);
  const multiple = props.multiple ?? list;
  const isMobile = useIsMobile();
  const showPreview = props.showPreview ?? true;
  const showRemove = props.showRemove ?? true;
  const [innerValue, setInnerValue] = useState(props.value);
  const mergedValue = props.value !== undefined ? props.value : innerValue;
  const values = toValues(mergedValue);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const localUrlsRef = useRef(new Set<string>());
  const mountedRef = useRef(true);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewCurrent, setPreviewCurrent] = useState(0);

  useEffect(() => {
    ensureCropUploadFieldStyles();
  }, []);

  useEffect(() => {
    setInnerValue(props.value);
  }, [props.value]);

  useEffect(() => {
    if (!previewOpen) return;
    if (values.length === 0 || previewCurrent >= values.length) {
      setPreviewOpen(false);
    }
  }, [previewCurrent, previewOpen, values.length]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const url of localUrlsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  const commitValues = (next: string[]) => {
    for (const url of localUrlsRef.current) {
      if (!next.includes(url)) URL.revokeObjectURL(url);
    }
    localUrlsRef.current = new Set(
      [...localUrlsRef.current].filter((url) => next.includes(url)),
    );
    valuesRef.current = next;
    const nextValue = fromValues(next, maxCount);
    setInnerValue(nextValue);
    props.onChange?.(nextValue);
  };

  const handleCropped = async (file: File) => {
    if (props.onCropped) {
      const result = await props.onCropped(file);
      if (result === false) return false;
    }

    setUploading(true);
    try {
      const createdLocally = !props.upload;
      const nextUrl = props.upload ? await props.upload(file) : URL.createObjectURL(file);
      if (!mountedRef.current) {
        if (createdLocally && isBlobUrl(nextUrl)) URL.revokeObjectURL(nextUrl);
        return;
      }
      if (createdLocally && isBlobUrl(nextUrl)) {
        localUrlsRef.current.add(nextUrl);
      }
      const next =
        maxCount === 1 ? [nextUrl] : [...valuesRef.current, nextUrl].slice(0, maxCount);
      commitValues(next);
    } finally {
      if (mountedRef.current) setUploading(false);
    }
    return;
  };

  const fileList: UploadFile[] = values.map((url, index) => ({
    uid: `${index}-${url}`,
    name: 'image',
    status: uploading && index === values.length - 1 ? 'uploading' : 'done',
    url,
  }));

  const contextValue = useMemo(
    () => ({
      value: values[0],
      values,
      minCount,
      maxCount,
      multiple,
      uploading,
      disabled: !!props.disabled,
      accept,
      cropShape,
      showPreview,
      showRemove,
      previewWidth: props.previewWidth,
      previewHeight: props.previewHeight,
      isMobile,
      id: props.id,
      fileList,
      remove: (index?: number) => {
        if (index == null) {
          if (minCount > 0) return;
          commitValues([]);
          return;
        }
        if (!canRemoveCount(values.length, minCount)) return;
        commitValues(values.filter((_, current) => current !== index));
      },
      openPreview: (index: number) => {
        if (!showPreview || !values[index]) return;
        setPreviewCurrent(index);
        setPreviewOpen(true);
      },
      cropUploadProps: {
        aspect: props.aspect,
        quality: props.quality,
        cropShape: props.cropShape,
        zoomSlider: props.zoomSlider,
        minZoom: props.minZoom,
        maxZoom: props.maxZoom,
        maxSize: props.maxSize,
        maxFileSize: props.maxFileSize,
        beforeCrop: props.beforeCrop,
        onError: props.onError,
        accept,
        classNames: props.classNames,
        styles: props.styles,
        title: props.title,
        okText: props.okText,
        cancelText: props.cancelText,
      },
      onCropped: handleCropped,
    }),
    [
      accept,
      cropShape,
      fileList,
      minCount,
      maxCount,
      multiple,
      props.aspect,
      props.beforeCrop,
      props.cancelText,
      props.classNames,
      props.cropShape,
      props.disabled,
      props.id,
      showPreview,
      showRemove,
      isMobile,
      props.previewWidth,
      props.previewHeight,
      props.formats,
      props.accept,
      props.maxSize,
      props.maxFileSize,
      props.maxZoom,
      props.minZoom,
      props.okText,
      props.onChange,
      props.onCropped,
      props.onError,
      props.quality,
      props.styles,
      props.title,
      props.upload,
      props.value,
      props.zoomSlider,
      uploading,
      values,
    ],
  );

  return (
    <CropUploadFieldContext.Provider value={contextValue}>
      <InlineStyle id={STYLE_ID} css={cropUploadFieldCss} />
      {props.children ?? <CropUploadLayoutView preset={resolvePreset(props)} />}
      {values.length > 0 ? (
        <Image.PreviewGroup
          items={values}
          preview={{
            open: previewOpen,
            current: previewCurrent,
            onOpenChange: (open) => {
              setPreviewOpen(open);
            },
            onChange: (next) => {
              setPreviewCurrent(next);
            },
          }}
        />
      ) : null}
    </CropUploadFieldContext.Provider>
  );
};
