import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ku-iq */
export default I18n.satisfies(zh).define({
  required: '${label} باربکە',
  minCount: 'لانیکەم {{min}} وێنە باربکە',
  maxCount: 'دەتوانیت زۆرترین {{max}} وێنە باربکەیت',
});
