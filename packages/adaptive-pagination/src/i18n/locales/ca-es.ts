import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** ca-es */
export default I18n.satisfies(zh).define({
  prev: 'Anterior',
  next: 'Següent',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / pàgina',
  jump: 'Anar a',
  jumpConfirm: 'Confirma',
  sizeChanger: 'Mida de pàgina',
});
