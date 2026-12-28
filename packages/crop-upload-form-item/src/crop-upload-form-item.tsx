import { CropUpload } from '@antd-ui/crop-upload';
import type { CropUploadValue } from '@antd-ui/crop-upload';
import { useTranslate } from '@antd-ui/config-provider';
import { Form } from 'antd';
import type { FormItemProps } from 'antd';
import type { FC } from 'react';
import { resolveCountLimits, toValues } from './count.ts';
import { resolveFieldLabel } from './field-label.ts';
import { i18n } from './i18n/index.ts';
import type { OwnProps } from './types.ts';

function withRequiredMessage(
  rules: FormItemProps['rules'],
  message: string,
): FormItemProps['rules'] {
  return rules?.map((rule) => {
    if (typeof rule !== 'object' || rule == null) return rule;
    if (rule.required && rule.message == null) {
      return { ...rule, message };
    }
    return rule;
  });
}

const CropUploadFormItemRoot: FC<OwnProps> = (props) => {
  const translate = useTranslate(i18n);
  const { hideLabel, ...formItemProps } = props.formItem ?? {};
  const cropUploadProps = props.cropUpload ?? {};
  const { minCount, maxCount, list } = resolveCountLimits(
    cropUploadProps.minCount,
    cropUploadProps.maxCount,
  );
  const fieldLabel = resolveFieldLabel(formItemProps.label, formItemProps.name);
  const requiredMessage = translate('required');
  const countRule: NonNullable<FormItemProps['rules']>[number] = {
    validator: async (_, value: CropUploadValue | undefined) => {
      const count = toValues(value).length;
      if (minCount > 1 && count > 0 && count < minCount) {
        throw new Error(translate('minCount', { min: minCount }));
      }
      if (count > maxCount) {
        throw new Error(translate('maxCount', { max: maxCount }));
      }
    },
  };
  const userRules = withRequiredMessage(formItemProps.rules, requiredMessage);
  const rules = [
    ...(minCount > 0 ? [{ required: true, message: requiredMessage }] : []),
    ...(minCount > 1 || list ? [countRule] : []),
    ...(userRules ?? []),
  ];

  return (
    <Form.Item
      {...formItemProps}
      // 不传 `label={null}`，避免横向布局按空 label 给控件加偏移。
      label={hideLabel ? undefined : formItemProps.label}
      messageVariables={
        fieldLabel
          ? { label: fieldLabel, ...formItemProps.messageVariables }
          : formItemProps.messageVariables
      }
      rules={rules.length > 0 ? rules : formItemProps.rules}
    >
      <CropUpload {...cropUploadProps} />
    </Form.Item>
  );
};

/**
 * 将裁剪上传接入 `Form.Item`。
 * `formItem` 交给表单项，`cropUpload` 交给 `CropUpload`。
 * `cropUpload.minCount` 大于 `0` 或规则含 `required` 时，由 `Form.Item` 在底部提示「请上传 {label}」。
 * `formItem.hideLabel` 时不渲染 label 行，错误文案仍使用 `label`。
 * 当前张数小于等于 `minCount` 时不能删除。
 */
export const CropUploadFormItem: FC<OwnProps> = CropUploadFormItemRoot;
