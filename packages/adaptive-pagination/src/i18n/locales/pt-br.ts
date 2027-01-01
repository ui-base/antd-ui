import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** pt-br */
export default I18n.satisfies(zh).define({
  prev: 'Anterior',
  next: 'Próxima',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / página',
  jump: 'Vá até',
  jumpConfirm: 'confirme',
  sizeChanger: 'Por página',
});
