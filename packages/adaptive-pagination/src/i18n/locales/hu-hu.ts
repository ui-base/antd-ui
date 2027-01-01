import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** hu-hu */
export default I18n.satisfies(zh).define({
  prev: 'Előző',
  next: 'Következő',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / oldal',
  jump: 'Ugrás',
  jumpConfirm: 'megerősít',
  sizeChanger: 'Oldalméret',
});
