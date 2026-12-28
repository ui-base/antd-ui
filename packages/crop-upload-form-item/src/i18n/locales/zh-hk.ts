import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** zh-hk */
export default I18n.satisfies(zh).define({
  required: '請上載${label}',
  minCount: '最少上載 {{min}} 張圖片',
  maxCount: '最多上載 {{max}} 張圖片',
});
