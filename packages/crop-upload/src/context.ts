import type { UploadFile } from 'antd';
import { createContext } from 'react';
import type { CropUploadInterceptorProps } from './crop-upload-interceptor.tsx';
import type { CropShape } from './types.ts';

/** 字段内部状态，供 slot 组件读取。 */
export type CropUploadFieldContextValue = {
  /** 第一张图片地址。 */
  value?: string;
  /** 全部图片地址。 */
  values: string[];
  minCount: number;
  maxCount: number;
  multiple: boolean;
  uploading: boolean;
  disabled: boolean;
  accept: string;
  cropShape: CropShape;
  showPreview: boolean;
  showRemove: boolean;
  previewWidth?: number;
  previewHeight?: number;
  isMobile: boolean;
  id?: string;
  fileList: UploadFile[];
  /** 删除指定下标；不传则清空。 */
  remove: (index?: number) => void;
  /** 打开指定下标的图片预览。 */
  openPreview: (index: number) => void;
  cropUploadProps: Omit<CropUploadInterceptorProps, 'children' | 'onCropped'>;
  onCropped: (file: File) => Promise<void | boolean>;
};

export const CropUploadFieldContext = createContext<CropUploadFieldContextValue | null>(
  null,
);
