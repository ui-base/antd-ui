import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** hr-hr */
export default I18n.satisfies(zh).define({
  required: 'Učitajte ${label}',
  minCount: 'Učitajte najmanje {{min}} slike',
  maxCount: 'Možete učitati najviše {{max}} slika',
});
