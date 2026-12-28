import { theme } from 'antd';
import { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { sanitizeReviewHtml } from './html/sanitize.ts';
import { createTiptapTokenStyle, ensureTiptapStyles } from './styles.ts';
import type { TiptapReviewProps } from './types.ts';
import { mergeClassName, mergeStyle } from './utils.ts';

/** 只读渲染 `TiptapEditor` 产出的 HTML，样式与编辑区对齐。 */
export const TiptapReview: FC<TiptapReviewProps> = (props) => {
  const { token } = theme.useToken();
  const tokenStyle = useMemo(() => createTiptapTokenStyle(token), [token]);

  useEffect(() => {
    ensureTiptapStyles();
  }, []);

  return (
    <div
      className={mergeClassName('antd-ui-tiptap-review', props.className)}
      style={mergeStyle(tokenStyle, props.style)}
      dangerouslySetInnerHTML={{ __html: sanitizeReviewHtml(props.html) }}
    />
  );
};
