import type { CropUploadProps } from '@antd-ui/crop-upload';
import type { FormItemProps } from 'antd';

/** 交给 `Form.Item` 的配置。`children` 由内部放入 `CropUpload`。 */
export type CropUploadFormItemFieldProps = Omit<FormItemProps, 'children'> & {
  /**
   * 隐藏 label 行。仍会用 `label` 生成校验错误文案。
   * 默认值：`false`
   */
  hideLabel?: boolean;
};

/** 交给 `CropUpload` 的配置。`value` / `onChange` 由 `Form.Item` 注入。 */
export type CropUploadFormItemUploadProps = Omit<CropUploadProps, 'value' | 'onChange'>;

/** `CropUploadFormItem` 自身 props。表单与裁剪上传配置分开传入。 */
export type OwnProps = {
  /** `Form.Item` 配置，如 `name`、`label`、`rules`、`hidden`、`hideLabel`。 */
  formItem?: CropUploadFormItemFieldProps;
  /**
   * `CropUpload` 配置。
   * `minCount` 大于 `0` 时表单项按必填校验，失败时在底部提示请上传对应 `label`。
   * 当前张数小于等于该值时不能删除。
   */
  cropUpload?: CropUploadFormItemUploadProps;
};
