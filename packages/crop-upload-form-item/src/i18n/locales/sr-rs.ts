import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** sr-rs */
export default I18n.satisfies(zh).define({
  required: 'Отпремите ${label}',
  minCount: 'Отпремите најмање {{min}} слика',
  maxCount: 'Можете отпремити највише {{max}} слика',
});
