import { useContext } from 'react';
import { CropUploadFieldContext } from './context.ts';
import type { CropUploadFieldContextValue } from './context.ts';

/** 读取裁剪上传字段状态。必须在 `CropUpload` 内使用。 */
export function useCropUploadField(): CropUploadFieldContextValue {
  const context = useContext(CropUploadFieldContext);
  if (!context) {
    throw new Error('useCropUploadField 必须在 CropUpload 内使用');
  }
  return context;
}
