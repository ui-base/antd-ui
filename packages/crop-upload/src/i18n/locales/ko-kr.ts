import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ko-kr */
export default I18n.satisfies(zh).define({
  title: '이미지 자르기',
  failed: '자르기에 실패했습니다',
  invalidType: '지원하지 않는 이미지 형식입니다',
  maxFileSize: '이미지 크기는 {{size}}를 초과할 수 없습니다',
  zoomIn: '확대',
  zoomOut: '축소',
  remove: '삭제',
  upload: '업로드',
  select: '이미지 선택',
  preview: '미리보기',
  dragTitle: '클릭하거나 이미지를 여기로 끌어다 놓으세요',
  dragHint: '일반적인 이미지 형식을 지원하며 선택 후 자를 수 있습니다',
});
