import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** nl-nl */
export default I18n.satisfies(zh).define({
  prev: 'Vorige',
  next: 'Volgende',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / pagina',
  jump: 'Ga naar',
  jumpConfirm: 'bevestigen',
  sizeChanger: 'Per pagina',
});
