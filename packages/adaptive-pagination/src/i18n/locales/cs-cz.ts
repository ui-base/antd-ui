import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** cs-cz */
export default I18n.satisfies(zh).define({
  prev: 'Předchozí',
  next: 'Další',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / stránka',
  jump: 'Přejít',
  jumpConfirm: 'potvrdit',
  sizeChanger: 'Položek na stránku',
});
