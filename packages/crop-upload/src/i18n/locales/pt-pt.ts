import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pt-pt */
export default I18n.satisfies(zh).define({
  title: 'Recortar imagem',
  failed: 'Falha ao recortar',
  invalidType: 'Formato de imagem não suportado',
  maxFileSize: 'O tamanho da imagem não pode exceder {{size}}',
  zoomIn: 'Ampliar',
  zoomOut: 'Reduzir',
  remove: 'Remover',
  upload: 'Carregar',
  select: 'Selecionar imagem',
  preview: 'Pré-visualizar',
  dragTitle: 'Clique ou arraste a imagem para aqui',
  dragHint: 'Formatos comuns, recorte depois de selecionar',
});
