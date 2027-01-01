import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** mk-mk */
export default I18n.satisfies(zh).define({
  prev: 'Претходна',
  next: 'Следна',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / страница',
  jump: 'Оди на',
  jumpConfirm: 'потврди',
  sizeChanger: 'По страница',
});
