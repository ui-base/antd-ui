import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** lt-lt */
export default I18n.satisfies(zh).define({
  required: 'Įkelkite ${label}',
  minCount: 'Įkelkite bent {{min}} nuotraukas',
  maxCount: 'Galite įkelti daugiausia {{max}} nuotraukų',
});
