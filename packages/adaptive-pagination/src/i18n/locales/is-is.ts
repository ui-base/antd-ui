import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** is-is */
export default I18n.satisfies(zh).define({
  prev: 'Fyrri',
  next: 'Næsta',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / síða',
  jump: 'Síða',
  jumpConfirm: 'staðfest',
  sizeChanger: 'Á síðu',
});
