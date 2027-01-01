import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** pt-pt */
export default I18n.satisfies(zh).define({
  prev: 'Anterior',
  next: 'Seguinte',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / página',
  jump: 'Saltar',
  jumpConfirm: 'confirmar',
  sizeChanger: 'Por página',
});
