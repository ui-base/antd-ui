import { describe, expect, test } from 'vitest';
import { sanitizeReviewHtml } from '../src/html/sanitize.ts';
import { findUrlsInText } from '../src/link/link-url.ts';
import { isOwnDomainImageUrl } from '../src/image/image-upload.ts';

describe('sanitizeReviewHtml', () => {
  test('保留正文并去掉危险标记', () => {
    const html = sanitizeReviewHtml(
      '<p>预览</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>',
    );
    expect(html).toContain('预览');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('javascript:');
  });
});

describe('findUrlsInText', () => {
  test('自动链接保留路径和查询', () => {
    const matches = findUrlsInText('见 https://example.com/a/b?x=1#hash 结束', 'https');
    expect(matches[0]?.value).toBe('https://example.com/a/b?x=1#hash');
  });
});

describe('isOwnDomainImageUrl', () => {
  test('只把当前 host 及其子域视为本站', () => {
    expect(isOwnDomainImageUrl('https://cdn.example.com/a.png')).toBe(false);
    const own = `${window.location.protocol}//${window.location.host}/a.png`;
    expect(isOwnDomainImageUrl(own)).toBe(true);
  });
});
