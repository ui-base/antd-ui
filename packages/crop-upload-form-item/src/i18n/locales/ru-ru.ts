import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ru-ru */
export default I18n.satisfies(zh).define({
  required: 'Загрузите ${label}',
  minCount: 'Загрузите не менее {{min}} изображений',
  maxCount: 'Можно загрузить не более {{max}} изображений',
});
