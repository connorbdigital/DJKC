import { DomUtils, parseDocument } from 'htmlparser2';

type DomNode = ReturnType<typeof parseDocument>['children'][number];

const SKIPPED_ELEMENTS = new Set([
  'head',
  'script',
  'style',
  'noscript',
  'template',
  'svg',
  'iframe',
]);

const BLOCK_ELEMENTS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'dd',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'tbody',
  'thead',
  'tfoot',
  'tr',
  'ul',
]);

const LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
/** Resolves relative links so they pass the protocol check unchanged. */
const RELATIVE_BASE = 'https://relative.invalid/';

/**
 * The `href` worth printing next to a link label, or null when there is none.
 * Parsing with `URL` normalizes the scheme the way browsers do (case, leading
 * whitespace and control characters, tabs and newlines inside it), and only
 * relative links and http(s)/mailto targets are kept.
 */
export const getPrintableHref = (href: string | undefined) => {
  const trimmed = href?.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    !URL.canParse(trimmed, RELATIVE_BASE)
  ) {
    return null;
  }
  return LINK_PROTOCOLS.has(new URL(trimmed, RELATIVE_BASE).protocol)
    ? trimmed
    : null;
};

const renderNodes = (nodes: DomNode[]): string =>
  nodes.map((node) => renderNode(node)).join('');

const renderNode = (node: DomNode): string => {
  if (DomUtils.isText(node)) {
    return node.data;
  }
  if (!DomUtils.isTag(node)) {
    return DomUtils.hasChildren(node) ? renderNodes(node.children) : '';
  }
  const name = node.name.toLowerCase();
  if (SKIPPED_ELEMENTS.has(name)) {
    return '';
  }
  const content = renderNodes(node.children);
  if (name === 'a') {
    const label = content.trim();
    const href = getPrintableHref(node.attribs.href);
    if (!href) {
      return label;
    }
    return label && label !== href ? `${label} [${href}]` : href;
  }
  if (name === 'br') {
    return '\n';
  }
  if (name === 'li') {
    return `\n * ${content}`;
  }
  if (name === 'td' || name === 'th') {
    return `${content} `;
  }
  if (BLOCK_ELEMENTS.has(name)) {
    return `\n${content}\n`;
  }
  return content;
};

/**
 * Plain-text rendering of an HTML page, close to what Anything's
 * `html-to-text` call produced: scripts, styles, comments and markup are
 * dropped, block elements and `<br>` become line breaks, list items get `* `
 * and links keep their target as `text [url]`.
 * Unlike `html-to-text`, lines are not wrapped at 80 characters and headings
 * keep their original case.
 */
export const htmlToText = (html: string) =>
  renderNodes(parseDocument(html).children)
    .split('\n')
    .map((line) => line.replace(/[ \t\r\f\v ]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
