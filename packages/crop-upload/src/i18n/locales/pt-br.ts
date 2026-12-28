import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** pt-br */
export default I18n.satisfies(zh).define({
  title: 'Cortar imagem',
  failed: 'Falha ao cortar',
  invalidType: 'Formato de imagem não suportado',
  maxFileSize: 'O tamanho da imagem não pode exceder {{size}}',
  zoomIn: 'Aumentar zoom',
  zoomOut: 'Diminuir zoom',
  remove: 'Remover',
  upload: 'Enviar',
  select: 'Selecionar imagem',
  preview: 'Pré-visualizar',
  dragTitle: 'Clique ou arraste a imagem para cá',
  dragHint: 'Formatos comuns, recorte depois de selecionar',
});
