import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** it-it */
export default I18n.satisfies(zh).define({
  title: 'Ritaglia immagine',
  failed: 'Ritaglio non riuscito',
  invalidType: 'Formato immagine non supportato',
  maxFileSize: 'La dimensione dell’immagine non può superare {{size}}',
  zoomIn: 'Ingrandisci',
  zoomOut: 'Riduci',
  remove: 'Rimuovi',
  upload: 'Carica',
  select: 'Seleziona immagine',
  preview: 'Anteprima',
  dragTitle: 'Clicca o trascina un’immagine qui',
  dragHint: 'Formati comuni, ritaglia dopo la selezione',
});
