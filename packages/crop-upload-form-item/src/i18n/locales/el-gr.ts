import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** el-gr */
export default I18n.satisfies(zh).define({
  required: 'Ανεβάστε ${label}',
  minCount: 'Ανεβάστε τουλάχιστον {{min}} εικόνες',
  maxCount: 'Μπορείτε να ανεβάσετε έως {{max}} εικόνες',
});
