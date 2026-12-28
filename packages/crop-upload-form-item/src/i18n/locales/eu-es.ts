import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** eu-es */
export default I18n.satisfies(zh).define({
  required: 'Igo ${label}',
  minCount: 'Igo gutxienez {{min}} irudi',
  maxCount: 'Gehienez {{max}} irudi igo ditzakezu',
});
