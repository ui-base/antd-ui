import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** da-dk */
export default I18n.satisfies(zh).define({
  prev: 'Forrige',
  next: 'Næste',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / side',
  jump: 'Gå til',
  jumpConfirm: 'bekræft',
  sizeChanger: 'Antal pr. side',
});
