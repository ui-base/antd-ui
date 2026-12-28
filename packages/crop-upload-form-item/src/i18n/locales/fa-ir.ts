import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** fa-ir */
export default I18n.satisfies(zh).define({
  required: '${label} را بارگذاری کنید',
  minCount: 'حداقل {{min}} تصویر بارگذاری کنید',
  maxCount: 'حداکثر {{max}} تصویر می‌توانید بارگذاری کنید',
});
