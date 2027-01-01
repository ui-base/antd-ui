import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** de-de */
export default I18n.satisfies(zh).define({
  prev: 'Zurück',
  next: 'Weiter',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / Seite',
  jump: 'Gehe zu',
  jumpConfirm: 'bestätigen',
  sizeChanger: 'Einträge pro Seite',
});
