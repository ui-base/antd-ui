import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ca-es */
export default I18n.satisfies(zh).define({
  required: 'Puja ${label}',
  minCount: 'Puja almenys {{min}} imatges',
  maxCount: 'Pots pujar com a màxim {{max}} imatges',
});
