import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** da-dk */
export default I18n.satisfies(zh).define({
  required: 'Upload ${label}',
  minCount: 'Upload mindst {{min}} billeder',
  maxCount: 'Du kan højst uploade {{max}} billeder',
});
