import { CropUpload } from '@antd-ui/crop-upload';
import type { FC } from 'react';

export type OwnProps = {
  name?: string;
  label?: string;
};

/** 脚手架占位，后续替换为正式实现。 */
export const CropUploadFormItem: FC<OwnProps> = (props) => {
  void props;
  return <CropUpload />;
};
