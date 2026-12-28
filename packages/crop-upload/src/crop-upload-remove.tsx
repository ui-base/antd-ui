import { useTranslate } from '@antd-ui/config-provider';
import type { FC } from 'react';
import { canRemoveCount } from './count.ts';
import { i18n } from './i18n/index.ts';
import type { CropUploadRemoveProps } from './types.ts';
import { useCropUploadField } from './use-crop-upload-field.ts';

/** 清除字段图片。无值、禁用或移动端时不渲染；H5 删除在图片右上角垃圾桶按钮。 */
export const CropUploadRemove: FC<CropUploadRemoveProps> = (props) => {
  const field = useCropUploadField();
  const translate = useTranslate(i18n);
  const hasValue =
    props.index == null ? field.values.length > 0 : !!field.values[props.index];
  const canRemove =
    props.index == null
      ? field.minCount <= 0
      : canRemoveCount(field.values.length, field.minCount);
  if (!hasValue || field.disabled || !field.showRemove || field.isMobile || !canRemove) {
    return null;
  }

  return (
    <button
      type="button"
      className={['antd-ui-crop-upload-field-remove', props.className]
        .filter(Boolean)
        .join(' ')}
      style={props.style}
      onClick={() => {
        field.remove(props.index);
      }}
    >
      {props.children ?? translate('remove')}
    </button>
  );
};
