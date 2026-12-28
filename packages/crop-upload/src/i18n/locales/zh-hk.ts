import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** zh-hk */
export default I18n.satisfies(zh).define({
  title: '裁剪圖片',
  failed: '裁剪失敗',
  invalidType: '不支援的圖片格式',
  maxFileSize: '圖片體積不能超過 {{size}}',
  zoomIn: '放大',
  zoomOut: '縮小',
  remove: '刪除',
  upload: '上載',
  select: '選擇圖片',
  preview: '預覽',
  dragTitle: '點擊或拖曳圖片到此處',
  dragHint: '支援常見圖片格式，選擇後可裁剪',
});
