/** 自动链接允许的字符：英文字母、数字、连字符、下划线 */
const DOMAIN_LABEL = String.raw`[a-zA-Z0-9_-]+`;
/** 多段域名，或带端口的单段主机名（如 localhost:8080） */
const URL_PORT = String.raw`:([1-9][0-9]{0,4})`;
const URL_PORT_OPTIONAL = String.raw`(?::[1-9][0-9]{0,4})?`;
const URL_HOST = String.raw`(?:(?:${DOMAIN_LABEL}\.)+${DOMAIN_LABEL}|${DOMAIN_LABEL}(?=${URL_PORT}))`;
const URL_PATH = String.raw`(?:\/[^\s?#]*)?`;
const URL_QUERY = String.raw`(?:\?[^\s#]*)?`;
const URL_HASH = String.raw`(?:#[^\s]*)?`;
const AUTO_LINK_URL_BODY = String.raw`${URL_HOST}${URL_PORT_OPTIONAL}${URL_PATH}${URL_QUERY}${URL_HASH}`;

/** 匹配含下划线/连字符域名的 URL（linkifyjs 无协议时会漏掉带 _ 的域名） */
const DOMAIN_URL_REGEX = new RegExp(
  String.raw`(?:https?:\/\/)?${AUTO_LINK_URL_BODY}`,
  'g',
);

const FULL_DOMAIN_URL_REGEX = new RegExp(
  String.raw`^(?:https?:\/\/)?${AUTO_LINK_URL_BODY}$`,
);

const TRAILING_PUNCTUATION = /[.,!?;]+$/;

export type UrlMatch = {
  value: string;
  href: string;
  start: number;
  end: number;
};

function toHref(value: string, defaultProtocol: string): string {
  return /^https?:\/\//i.test(value) ? value : `${defaultProtocol}://${value}`;
}

function trimTrailingPunctuation(value: string): string {
  return value.replace(TRAILING_PUNCTUATION, '');
}

function extractPortFromUrl(value: string): string | null {
  const hostAndRest = value.replace(/^https?:\/\//i, '');
  const match = hostAndRest.match(/:([1-9][0-9]{0,4})(?=\/|$)/);
  return match?.[1] ?? null;
}

function isValidPort(port: string): boolean {
  const num = Number(port);
  return Number.isInteger(num) && num >= 1 && num <= 65535;
}

function isAllowedAutoLinkUrl(value: string): boolean {
  if (!FULL_DOMAIN_URL_REGEX.test(value)) {
    return false;
  }

  const port = extractPortFromUrl(value);
  return port === null || isValidPort(port);
}

function isSubsumedBy(match: UrlMatch, other: UrlMatch): boolean {
  return (
    other !== match &&
    other.start <= match.start &&
    other.end >= match.end &&
    other.end - other.start > match.end - match.start
  );
}

function dedupeUrlMatches(matches: UrlMatch[]): UrlMatch[] {
  return matches.filter(
    (match, _, arr) => !arr.some((other) => isSubsumedBy(match, other)),
  );
}

function findDomainUrlMatches(text: string, defaultProtocol: string): UrlMatch[] {
  const matches: UrlMatch[] = [];
  DOMAIN_URL_REGEX.lastIndex = 0;

  for (const result of text.matchAll(DOMAIN_URL_REGEX)) {
    const raw = result[0];
    if (!raw || result.index === undefined) continue;

    const value = trimTrailingPunctuation(raw);
    if (!value || !isAllowedAutoLinkUrl(value)) continue;

    matches.push({
      value,
      href: toHref(value, defaultProtocol),
      start: result.index,
      end: result.index + value.length - 1,
    });
  }

  return matches;
}

/** 在文本中查找符合规则的 URL */
export function findUrlsInText(text: string, defaultProtocol: string): UrlMatch[] {
  if (!text) return [];
  return dedupeUrlMatches(findDomainUrlMatches(text, defaultProtocol));
}

function unwrapWrappedUrl(word: string): { candidate: string; offset: number } {
  const parenMatch = word.match(/^\((.+)\)$/);
  if (parenMatch?.[1]) {
    return { candidate: parenMatch[1], offset: 1 };
  }
  const bracketMatch = word.match(/^\[(.+)\]$/);
  if (bracketMatch?.[1]) {
    return { candidate: bracketMatch[1], offset: 1 };
  }
  return { candidate: word, offset: 0 };
}

/** 解析输入末尾单词中的链接，兼容域名含下划线/连字符 */
export function resolveAutolinkInWord(
  word: string,
  defaultProtocol: string,
): UrlMatch | null {
  const { candidate, offset: wrapOffset } = unwrapWrappedUrl(word);
  const trimmedCandidate = trimTrailingPunctuation(candidate);

  if (
    FULL_DOMAIN_URL_REGEX.test(trimmedCandidate) &&
    isAllowedAutoLinkUrl(trimmedCandidate)
  ) {
    const start = wrapOffset + candidate.indexOf(trimmedCandidate);
    return {
      value: trimmedCandidate,
      href: toHref(trimmedCandidate, defaultProtocol),
      start,
      end: start + trimmedCandidate.length - 1,
    };
  }

  const matches = findDomainUrlMatches(candidate, defaultProtocol);
  const fullMatch = matches.find(
    (match) => match.start === 0 && match.value === trimmedCandidate,
  );
  if (fullMatch) {
    return {
      ...fullMatch,
      start: wrapOffset + fullMatch.start,
      end: wrapOffset + fullMatch.end,
    };
  }

  return null;
}
