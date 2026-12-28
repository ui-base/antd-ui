import type { FC } from 'react';
import { CropUploadControl } from './crop-upload-control.tsx';
import { CropUploadPreview } from './crop-upload-preview.tsx';
import { CropUploadRemove } from './crop-upload-remove.tsx';
import { CropUploadTrigger } from './crop-upload-trigger.tsx';
import type { OwnProps } from './types.ts';

const CropUploadRoot: FC<OwnProps> = (props) => {
  return <CropUploadControl {...props} />;
};

/**
 * 裁剪上传。内部包含 `Upload`、裁剪弹层、预览与删除。
 * 默认使用内置布局；也可传入 `children`，用 `Trigger` / `Preview` / `Remove` 自定义组合。
 * 多选时按选择顺序逐张裁剪。PC 使用居中弹窗，H5 使用底部抽屉。
 */
export const CropUpload = Object.assign(CropUploadRoot, {
  Trigger: CropUploadTrigger,
  Preview: CropUploadPreview,
  Remove: CropUploadRemove,
});
