import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** az-az */
export default I18n.satisfies(zh).define({
  required: '${label} yükləyin',
  minCount: 'Ən azı {{min}} şəkil yükləyin',
  maxCount: 'Ən çox {{max}} şəkil yükləyə bilərsiniz',
});
