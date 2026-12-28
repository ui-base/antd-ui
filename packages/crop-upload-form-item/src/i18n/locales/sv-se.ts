import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sv-se */
export default I18n.satisfies(zh).define({
  required: 'Ladda upp ${label}',
  minCount: 'Ladda upp minst {{min}} bilder',
  maxCount: 'Du kan ladda upp högst {{max}} bilder',
});
