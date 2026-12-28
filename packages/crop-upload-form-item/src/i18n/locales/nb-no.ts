import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** nb-no */
export default I18n.satisfies(zh).define({
  required: 'Last opp ${label}',
  minCount: 'Last opp minst {{min}} bilder',
  maxCount: 'Du kan laste opp maks {{max}} bilder',
});
