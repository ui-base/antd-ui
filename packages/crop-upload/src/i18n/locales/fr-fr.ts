import { I18n } from '@i18nx/react';
import { zh } from './zh-cn.ts';

/** fr-fr */
export default I18n.satisfies(zh).define({
  title: "Rogner l'image",
  failed: 'Échec du rognage',
  invalidType: 'Format d’image non pris en charge',
  maxFileSize: 'La taille de l’image ne peut pas dépasser {{size}}',
  zoomIn: 'Zoom avant',
  zoomOut: 'Zoom arrière',
  remove: 'Supprimer',
  upload: 'Téléverser',
  select: 'Choisir une image',
  preview: 'Aperçu',
  dragTitle: 'Cliquez ou déposez une image ici',
  dragHint: 'Formats d’image courants, recadrage après sélection',
});
