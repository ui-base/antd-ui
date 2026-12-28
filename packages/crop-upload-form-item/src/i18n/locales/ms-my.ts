import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ms-my */
export default I18n.satisfies(zh).define({
  required: 'Sila muat naik ${label}',
  minCount: 'Muat naik sekurang-kurangnya {{min}} imej',
  maxCount: 'Anda boleh memuat naik paling banyak {{max}} imej',
});
