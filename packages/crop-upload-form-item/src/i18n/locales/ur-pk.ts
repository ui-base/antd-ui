import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ur-pk */
export default I18n.satisfies(zh).define({
  required: '${label} اپ لوڈ کریں',
  minCount: 'کم از کم {{min}} تصاویر اپ لوڈ کریں',
  maxCount: 'زیادہ سے زیادہ {{max}} تصاویر اپ لوڈ کی جا سکتی ہیں',
});
