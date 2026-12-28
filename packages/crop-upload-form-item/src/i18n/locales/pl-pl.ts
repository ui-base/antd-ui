import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pl-pl */
export default I18n.satisfies(zh).define({
  required: 'Prześlij ${label}',
  minCount: 'Prześlij co najmniej {{min}} obrazy',
  maxCount: 'Możesz przesłać maksymalnie {{max}} obrazów',
});
