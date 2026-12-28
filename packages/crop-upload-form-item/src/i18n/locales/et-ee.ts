import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** et-ee */
export default I18n.satisfies(zh).define({
  required: 'Laadi üles ${label}',
  minCount: 'Laadi üles vähemalt {{min}} pilti',
  maxCount: 'Saad üles laadida kuni {{max}} pilti',
});
