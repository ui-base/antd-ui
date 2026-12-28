import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** he-il */
export default I18n.satisfies(zh).define({
  required: 'יש להעלות את ${label}',
  minCount: 'יש להעלות לפחות {{min}} תמונות',
  maxCount: 'ניתן להעלות עד {{max}} תמונות',
});
