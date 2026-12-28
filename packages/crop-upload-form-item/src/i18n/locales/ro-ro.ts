import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ro-ro */
export default I18n.satisfies(zh).define({
  required: 'Încărcați ${label}',
  minCount: 'Încărcați cel puțin {{min}} imagini',
  maxCount: 'Puteți încărca cel mult {{max}} imagini',
});
