import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** uk-ua */
export default I18n.satisfies(zh).define({
  required: 'Завантажте ${label}',
  minCount: 'Завантажте щонайменше {{min}} зображення',
  maxCount: 'Можна завантажити щонайбільше {{max}} зображень',
});
