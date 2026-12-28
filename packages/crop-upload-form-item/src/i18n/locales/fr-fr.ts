import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** fr-fr */
export default I18n.satisfies(zh).define({
  required: 'Veuillez téléverser ${label}',
  minCount: 'Veuillez téléverser au moins {{min}} images',
  maxCount: 'Vous pouvez téléverser au plus {{max}} images',
});
