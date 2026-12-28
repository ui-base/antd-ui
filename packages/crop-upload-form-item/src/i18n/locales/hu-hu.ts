import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hu-hu */
export default I18n.satisfies(zh).define({
  required: 'Töltse fel: ${label}',
  minCount: 'Töltsön fel legalább {{min}} képet',
  maxCount: 'Legfeljebb {{max}} képet tölthet fel',
});
