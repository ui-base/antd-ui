import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** fr-fr */
export default I18n.satisfies(zh).define({
  prev: 'Précédent',
  next: 'Suivant',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} / page',
  jump: 'Aller à',
  jumpConfirm: 'confirmer',
  sizeChanger: 'Par page',
});
