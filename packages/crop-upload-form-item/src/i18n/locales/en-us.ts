import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** 英语 */
export const en = I18n.satisfies(zh).define({
  required: 'Please upload ${label}',
  minCount: 'Please upload at least {{min}} images',
  maxCount: 'You can upload at most {{max}} images',
});
