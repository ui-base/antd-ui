import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** nb-no */
export default I18n.satisfies(zh).define({
  prev: 'Forrige',
  next: 'Neste',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / side',
  jump: 'Gå til side',
  jumpConfirm: 'Bekreft',
  sizeChanger: 'Per side',
});
