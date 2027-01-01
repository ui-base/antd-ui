import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** sk-sk */
export default I18n.satisfies(zh).define({
  prev: 'Predchádzajúca',
  next: 'Ďalšia',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / strana',
  jump: 'Choď na',
  jumpConfirm: 'potvrdit',
  sizeChanger: 'Na stranu',
});
