import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** my-mm */
export default I18n.satisfies(zh).define({
  required: '${label} တင်ပါ',
  minCount: 'အနည်းဆုံး ပုံ {{min}} ပုံ တင်ပါ',
  maxCount: 'အများဆုံး ပုံ {{max}} ပုံ တင်နိုင်သည်',
});
