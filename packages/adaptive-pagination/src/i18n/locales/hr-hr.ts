import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** hr-hr */
export default I18n.satisfies(zh).define({
  prev: 'Prethodna',
  next: 'Sljedeća',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / stranica',
  jump: 'Idi na',
  jumpConfirm: 'potvrdi',
  sizeChanger: 'Po stranici',
});
