import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** th-th */
export default I18n.satisfies(zh).define({
  required: 'กรุณาอัปโหลด${label}',
  minCount: 'อัปโหลดอย่างน้อย {{min}} รูป',
  maxCount: 'อัปโหลดได้สูงสุด {{max}} รูป',
});
