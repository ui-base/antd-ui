import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mk-mk */
export default I18n.satisfies(zh).define({
  required: 'Прикачете ${label}',
  minCount: 'Прикачете најмалку {{min}} слики',
  maxCount: 'Можете да прикачите најмногу {{max}} слики',
});
