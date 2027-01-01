import { I18n } from '@i18nx/react';
import zh from './zh-cn';

/** ko-kr */
export default I18n.satisfies(zh).define({
  prev: '이전',
  next: '다음',
  page: '{{current}} / {{pages}}',
  pageSize: '{{size}}개/쪽',
  jump: '이동하기',
  jumpConfirm: '확인하다',
  sizeChanger: '쪽당 개수',
});
