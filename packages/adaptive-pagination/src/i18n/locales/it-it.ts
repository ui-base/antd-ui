import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** it-it */
export default I18n.satisfies(zh).define({
  prev: 'Precedente',
  next: 'Successiva',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / pagina',
  jump: 'vai a',
  jumpConfirm: 'Conferma',
  sizeChanger: 'Per pagina',
});
