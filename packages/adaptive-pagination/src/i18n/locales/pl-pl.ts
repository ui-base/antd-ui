import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** pl-pl */
export default I18n.satisfies(zh).define({
  prev: 'Poprzednia',
  next: 'Następna',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / stronę',
  jump: 'Idź do',
  jumpConfirm: 'potwierdź',
  sizeChanger: 'Na stronę',
});
