import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** bg-bg */
export default I18n.satisfies(zh).define({
  prev: 'Предишна',
  next: 'Следваща',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} на страница',
  jump: 'Към',
  jumpConfirm: 'потвърждавам',
  sizeChanger: 'Брой на страница',
});
