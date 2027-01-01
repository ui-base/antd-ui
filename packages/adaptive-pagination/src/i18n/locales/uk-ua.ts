import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** uk-ua */
export default I18n.satisfies(zh).define({
  prev: 'Попередня',
  next: 'Наступна',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} на сторінці',
  jump: 'Перейти',
  jumpConfirm: 'підтвердити',
  sizeChanger: 'На сторінці',
});
