import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** vi-vn */
export default I18n.satisfies(zh).define({
  required: 'Vui lòng tải lên ${label}',
  minCount: 'Vui lòng tải lên ít nhất {{min}} ảnh',
  maxCount: 'Bạn chỉ có thể tải lên tối đa {{max}} ảnh',
});
