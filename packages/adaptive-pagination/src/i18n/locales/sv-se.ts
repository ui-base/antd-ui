import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** sv-se */
export default I18n.satisfies(zh).define({
  prev: 'Föregående',
  next: 'Nästa',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / sida',
  jump: 'Gå till',
  jumpConfirm: 'bekräfta',
  sizeChanger: 'Per sida',
});
