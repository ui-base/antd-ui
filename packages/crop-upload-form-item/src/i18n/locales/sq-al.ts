import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sq-al */
export default I18n.satisfies(zh).define({
  required: 'Ju lutemi ngarkoni ${label}',
  minCount: 'Ngarko të paktën {{min}} imazhe',
  maxCount: 'Mund të ngarkosh më së shumti {{max}} imazhe',
});
