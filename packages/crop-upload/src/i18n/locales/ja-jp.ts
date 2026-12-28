import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** ja-jp */
export default I18n.satisfies(zh).define({
  title: '画像を切り抜く',
  failed: '切り抜きに失敗しました',
  invalidType: '対応していない画像形式です',
  maxFileSize: '画像サイズは {{size}} 以下にしてください',
  zoomIn: '拡大',
  zoomOut: '縮小',
  remove: '削除',
  upload: 'アップロード',
  select: '画像を選択',
  preview: 'プレビュー',
  dragTitle: 'クリックまたは画像をドラッグ',
  dragHint: '一般的な画像形式に対応。選択後に切り抜きます',
});
