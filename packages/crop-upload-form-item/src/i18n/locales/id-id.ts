import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** id-id */
export default I18n.satisfies(zh).define({
  required: 'Unggah ${label}',
  minCount: 'Unggah setidaknya {{min}} gambar',
  maxCount: 'Anda dapat mengunggah paling banyak {{max}} gambar',
});
