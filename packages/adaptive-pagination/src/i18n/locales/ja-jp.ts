import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** ja-jp */
export default I18n.satisfies(zh).define({
  prev: '前へ',
  next: '次へ',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}} 件/ページ',
  jump: '移動',
  jumpConfirm: '確認する',
  sizeChanger: '表示件数',
});
