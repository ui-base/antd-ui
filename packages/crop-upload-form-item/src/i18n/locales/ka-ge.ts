import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ka-ge */
export default I18n.satisfies(zh).define({
  required: 'ატვირთეთ ${label}',
  minCount: 'ატვირთეთ მინიმუმ {{min}} სურათი',
  maxCount: 'შეგიძლიათ ატვირთოთ მაქსიმუმ {{max}} სურათი',
});
