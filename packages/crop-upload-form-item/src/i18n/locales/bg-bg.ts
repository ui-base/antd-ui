import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** bg-bg */
export default I18n.satisfies(zh).define({
  required: 'Качете ${label}',
  minCount: 'Качете поне {{min}} изображения',
  maxCount: 'Можете да качите най-много {{max}} изображения',
});
