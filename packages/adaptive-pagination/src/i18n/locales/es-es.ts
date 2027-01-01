import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** es-es */
export default I18n.satisfies(zh).define({
  prev: 'Anterior',
  next: 'Siguiente',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / página',
  jump: 'Ir a',
  jumpConfirm: 'confirmar',
  sizeChanger: 'Por página',
});
