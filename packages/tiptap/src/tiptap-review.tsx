import { InlineStyle } from '@antd-ui/config-provider';
import { theme } from 'antd';
import { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { sanitizeReviewHtml } from './html/sanitize';
import {
  createTiptapTokenStyle,
  ensureTiptapStyles,
  STYLE_ID,
  tiptapCss,
} from './styles';
import type { TiptapReviewProps } from './types';
import { mergeClassName, mergeStyle } from './utils';

/** 只读渲染 `TiptapEditor` 产出的 HTML，样式与编辑区对齐。 */
export const TiptapReview: FC<TiptapReviewProps> = (props) => {
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createTiptapTokenStyle(token), [token]);

  useEffect(() => {
    ensureTiptapStyles();
  }, []);

  return (
    <>
      <InlineStyle id={STYLE_ID} css={tiptapCss} />
      <div
        className={mergeClassName('antd-ui-tiptap-review', props.className)}
        style={mergeStyle(tokenStyle, props.style)}
        dangerouslySetInnerHTML={{ __html: sanitizeReviewHtml(props.html) }}
      />
    </>
  );
};
