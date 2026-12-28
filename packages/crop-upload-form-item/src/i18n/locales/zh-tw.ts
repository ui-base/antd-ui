import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** zh-tw */
export default I18n.satisfies(zh).define({
  required: '請上傳${label}',
  minCount: '至少上傳 {{min}} 張圖片',
  maxCount: '最多上傳 {{max}} 張圖片',
});
