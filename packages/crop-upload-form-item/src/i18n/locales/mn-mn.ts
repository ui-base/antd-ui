import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** mn-mn */
export default I18n.satisfies(zh).define({
  required: '${label} оруулна уу',
  minCount: 'Дор хаяж {{min}} зураг оруулна уу',
  maxCount: 'Хамгийн ихдээ {{max}} зураг оруулах боломжтой',
});
