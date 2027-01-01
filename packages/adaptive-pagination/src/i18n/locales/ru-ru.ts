import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** ru-ru */
export default I18n.satisfies(zh).define({
  prev: 'Назад',
  next: 'Вперёд',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} на странице',
  jump: 'Перейти',
  jumpConfirm: 'подтвердить',
  sizeChanger: 'На странице',
});
