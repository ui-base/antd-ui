import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** lv-lv */
export default I18n.satisfies(zh).define({
  required: 'Augšupielādējiet ${label}',
  minCount: 'Augšupielādējiet vismaz {{min}} attēlus',
  maxCount: 'Varat augšupielādēt ne vairāk kā {{max}} attēlus',
});
