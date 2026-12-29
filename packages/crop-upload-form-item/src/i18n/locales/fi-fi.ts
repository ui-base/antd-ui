import { I18n } from '@i18nx/react';
import { zh } from './zh-cn';

/** fi-fi */
export default I18n.satisfies(zh).define({
  required: 'Lataa ${label}',
  minCount: 'Lataa vähintään {{min}} kuvaa',
  maxCount: 'Voit ladata enintään {{max}} kuvaa',
});
