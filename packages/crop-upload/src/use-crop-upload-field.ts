import { useContext } from 'react';
import { CropUploadFieldContext } from './context';
import type { CropUploadFieldContextValue } from './context';

/** 读取裁剪上传字段状态。必须在 `CropUpload` 内使用。 */
export function useCropUploadField(): CropUploadFieldContextValue {
  const context = useContext(CropUploadFieldContext);
  if (!context) {
    throw new Error('useCropUploadField 必须在 CropUpload 内使用');
  }
  return context;
}
