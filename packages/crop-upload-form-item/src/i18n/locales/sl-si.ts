import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** sl-si */
export default I18n.satisfies(zh).define({
  required: 'Naložite ${label}',
  minCount: 'Naložite vsaj {{min}} slike',
  maxCount: 'Naložite lahko največ {{max}} slik',
});
