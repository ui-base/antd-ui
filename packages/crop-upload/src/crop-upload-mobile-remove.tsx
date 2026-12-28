import { useTranslate } from '@antd-ui/config-provider';
import { DeleteOutlined } from '@ant-design/icons';
import { theme } from 'antd';
import type { FC, MouseEvent } from 'react';
import { canRemoveCount } from './count.ts';
import { i18n } from './i18n/index.ts';
import { useCropUploadField } from './use-crop-upload-field.ts';

/** 移动端图片右上角的删除按钮。 */
export const CropUploadMobileRemove: FC<{ index: number }> = (props) => {
  const field = useCropUploadField();
  const translate = useTranslate(i18n);
  const { token } = theme.useToken();

  if (
    !field.showRemove ||
    field.disabled ||
    !canRemoveCount(field.values.length, field.minCount)
  ) {
    return null;
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    field.remove(props.index);
  };

  return (
    <button
      type="button"
      className="antd-ui-crop-upload-mobile-remove"
      aria-label={translate('remove')}
      style={{ background: token.colorError }}
      onClick={handleClick}
    >
      <DeleteOutlined aria-hidden />
    </button>
  );
};
