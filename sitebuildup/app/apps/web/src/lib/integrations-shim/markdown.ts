/**
 * Markdown to HTML for the PDF integration, covering the GitHub-flavoured
 * syntax Anything's remark pipeline rendered: headings, paragraphs, emphasis,
 * strikethrough, inline and fenced code, links, images, blockquotes, nested
 * lists, task lists, tables and rules. Like remark without
 * `allowDangerousHtml`, raw HTML in the markdown is not rendered; here it is
 * escaped so it shows as text. Written without a parser package so the
 * exported app gains no dependencies.
 */
const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SAFE_URL_PATTERN = /^(?:https?:|mailto:|tel:|data:image\/|#|\/|\.)/i;

/** Drops script URLs; relative and http(s) links pass through. */
const sanitizeUrl = (url: string) => {
  const trimmed = url.trim();
  return SAFE_URL_PATTERN.test(trimmed) || !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)
    ? trimmed
    : '';
};

const PLACEHOLDER = '\u0000';

/** Inline markdown; `text` is raw markdown, the result is HTML. */
export const renderInline = (text: string) => {
  const stash: string[] = [];
  const keep = (html: string) => {
    stash.push(html);
    return `${PLACEHOLDER}${stash.length - 1}${PLACEHOLDER}`;
  };
  let html = text
    .replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_match, _ticks, code: string) =>
      keep(`<code>${escapeHtml(code.trim())}</code>`)
    )
    .replace(/\\([\\`*_{}[\]()#+\-.!~|>])/g, (_match, character: string) =>
      keep(escapeHtml(character))
    );
  html = escapeHtml(html)
    .replace(
      /!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+&quot;([^)]*)&quot;)?\s*\)/g,
      (_match, alt: string, src: string, title: string | undefined) =>
        keep(
          `<img src="${sanitizeUrl(src)}" alt="${alt}"${title ? ` title="${title}"` : ''}>`
        )
    )
    .replace(
      /\[([^\]]+)\]\(\s*([^)\s]+)(?:\s+&quot;([^)]*)&quot;)?\s*\)/g,
      (_match, label: string, href: string, title: string | undefined) =>
        `${keep(`<a href="${sanitizeUrl(href)}"${title ? ` title="${title}"` : ''}>`)}${label}${keep('</a>')}`
    )
    .replace(
      /&lt;((?:https?:\/\/|mailto:)[^\s&]+)&gt;/g,
      (_match, url: string) => keep(`<a href="${sanitizeUrl(url)}">${url}</a>`)
    )
    .replace(
      /(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,:;"')\]])/g,
      (_match, before: string, url: string) =>
        `${before}${keep(`<a href="${url}">${url}</a>`)}`
    )
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '<strong>$2</strong>')
    .replace(/(^|[^\w*])\*(?=\S)([\s\S]*?\S)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^\w_])_(?=\S)([\s\S]*?\S)_(?![\w_])/g, '$1<em>$2</em>')
    .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>')
    .replace(/(?: {2,}|\\)\n/g, '<br>\n');
  const placeholderPattern = new RegExp(
    `${PLACEHOLDER}(\\d+)${PLACEHOLDER}`,
    'g'
  );
  // Stashed fragments can contain other placeholders (e.g. a code span in a link).
  while (placeholderPattern.test(html)) {
    html = html.replace(
      placeholderPattern,
      (_match, index: string) => stash[Number(index)] ?? ''
    );
  }
  return html;
};

const FENCE_PATTERN = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)[^`]*$/;
const HEADING_PATTERN = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
const RULE_PATTERN = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE_PATTERN = /^ {0,3}> ?(.*)$/;
const LIST_ITEM_PATTERN = /^( *)([-*+]|\d{1,9}[.)])(\s+(.*))?$/;
const TABLE_DIVIDER_PATTERN = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

const splitTableRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

const getAlignment = (cell: string) => {
  const left = cell.startsWith(':');
  const right = cell.endsWith(':');
  if (left && right) {
    return 'center';
  }
  if (right) {
    return 'right';
  }
  return left ? 'left' : null;
};

const isBlockStart = (line: string) =>
  FENCE_PATTERN.test(line) ||
  HEADING_PATTERN.test(line) ||
  RULE_PATTERN.test(line) ||
  QUOTE_PATTERN.test(line) ||
  LIST_ITEM_PATTERN.test(line);

const renderTable = (lines: string[]) => {
  const [headerLine = '', dividerLine = '', ...bodyLines] = lines;
  const alignments = splitTableRow(dividerLine).map(getAlignment);
  const cell = (tag: 'th' | 'td', content: string, index: number) => {
    const align = alignments[index];
    return `<${tag}${align ? ` align="${align}"` : ''}>${renderInline(content)}</${tag}>`;
  };
  const header = splitTableRow(headerLine)
    .map((content, index) => cell('th', content, index))
    .join('');
  const body = bodyLines
    .map(
      (line) =>
        `<tr>${splitTableRow(line)
          .map((content, index) => cell('td', content, index))
          .join('')}</tr>`
    )
    .join('\n');
  return `<table>\n<thead>\n<tr>${header}</tr>\n</thead>${body ? `\n<tbody>\n${body}\n</tbody>` : ''}\n</table>`;
};

type ListItem = { lines: string[] };

/** Collects one list starting at `start`; returns its HTML and the next line index. */
const renderList = (lines: string[], start: number) => {
  const first = LIST_ITEM_PATTERN.exec(lines[start] ?? '');
  const baseIndent = first?.[1]?.length ?? 0;
  const ordered = /\d/.test(first?.[2] ?? '');
  const startNumber = ordered ? Number.parseInt(first?.[2] ?? '1', 10) : 1;
  const items: ListItem[] = [];
  let index = start;
  let contentIndent = baseIndent + 2;
  while (index < lines.length) {
    const line = lines[index] ?? '';
    const match = LIST_ITEM_PATTERN.exec(line);
    if (
      match &&
      (match[1]?.length ?? 0) === baseIndent &&
      /\d/.test(match[2] ?? '') === ordered
    ) {
      contentIndent = baseIndent + (match[2]?.length ?? 1) + 1;
      items.push({ lines: [match[4] ?? ''] });
      index += 1;
      continue;
    }
    const current = items.at(-1);
    if (!current) {
      break;
    }
    if (line.trim() === '') {
      const next = lines[index + 1] ?? '';
      const nextIndent = /^ */.exec(next)?.[0].length ?? 0;
      if (next.trim() === '' || nextIndent < contentIndent) {
        const nextItem = LIST_ITEM_PATTERN.exec(next);
        if (!nextItem || (nextItem[1]?.length ?? 0) !== baseIndent) {
          break;
        }
      }
      current.lines.push('');
      index += 1;
      continue;
    }
    const indent = /^ */.exec(line)?.[0].length ?? 0;
    if (indent >= contentIndent || indent > baseIndent) {
      current.lines.push(line.slice(Math.min(indent, contentIndent)));
      index += 1;
      continue;
    }
    if (isBlockStart(line)) {
      break;
    }
    // Lazy continuation of the item's paragraph.
    current.lines.push(line.trim());
    index += 1;
  }
  const tag = ordered ? 'ol' : 'ul';
  const startAttribute =
    ordered && startNumber !== 1 ? ` start="${startNumber}"` : '';
  const renderedItems = items.map(({ lines: itemLines }) => {
    const [firstLine = '', ...rest] = itemLines;
    const task = /^\[([ xX])\]\s+/.exec(firstLine);
    const checkbox = task
      ? `<input type="checkbox" disabled${task[1] === ' ' ? '' : ' checked'}> `
      : '';
    const body = [task ? firstLine.slice(task[0].length) : firstLine, ...rest];
    const isTight = !body.slice(0, -1).some((line) => line.trim() === '');
    const blocks = renderBlocks(body);
    const content = isTight
      ? blocks.replace(/^<p>([\s\S]*?)<\/p>/, '$1')
      : blocks;
    return `<li>${checkbox}${content}</li>`;
  });
  return {
    html: `<${tag}${startAttribute}>\n${renderedItems.join('\n')}\n</${tag}>`,
    next: index,
  };
};

const renderBlocks = (lines: string[]): string => {
  const blocks: string[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index] ?? '';
    if (line.trim() === '') {
      index += 1;
      continue;
    }
    const fence = FENCE_PATTERN.exec(line);
    if (fence?.[1]) {
      const marker = fence[1];
      const language = fence[2];
      const code: string[] = [];
      index += 1;
      while (
        index < lines.length &&
        !new RegExp(`^ {0,3}${marker[0]}{${marker.length},}\\s*$`).test(
          lines[index] ?? ''
        )
      ) {
        code.push(lines[index] ?? '');
        index += 1;
      }
      index += 1;
      const languageClass = language
        ? ` class="language-${escapeHtml(language)}"`
        : '';
      blocks.push(
        `<pre><code${languageClass}>${escapeHtml(code.join('\n'))}${code.length > 0 ? '\n' : ''}</code></pre>`
      );
      continue;
    }
    const heading = HEADING_PATTERN.exec(line);
    if (heading?.[1]) {
      const level = heading[1].length;
      blocks.push(`<h${level}>${renderInline(heading[2] ?? '')}</h${level}>`);
      index += 1;
      continue;
    }
    if (RULE_PATTERN.test(line)) {
      blocks.push('<hr>');
      index += 1;
      continue;
    }
    if (QUOTE_PATTERN.test(line)) {
      const quoted: string[] = [];
      while (index < lines.length) {
        const quoteLine = QUOTE_PATTERN.exec(lines[index] ?? '');
        if (!quoteLine) {
          break;
        }
        quoted.push(quoteLine[1] ?? '');
        index += 1;
      }
      blocks.push(`<blockquote>\n${renderBlocks(quoted)}\n</blockquote>`);
      continue;
    }
    if (LIST_ITEM_PATTERN.test(line)) {
      const list = renderList(lines, index);
      blocks.push(list.html);
      index = list.next;
      continue;
    }
    if (
      line.includes('|') &&
      TABLE_DIVIDER_PATTERN.test(lines[index + 1] ?? '')
    ) {
      const tableLines: string[] = [];
      while (
        index < lines.length &&
        (lines[index] ?? '').includes('|') &&
        (lines[index] ?? '').trim() !== ''
      ) {
        tableLines.push(lines[index] ?? '');
        index += 1;
      }
      blocks.push(renderTable(tableLines));
      continue;
    }
    const paragraph: string[] = [];
    while (index < lines.length) {
      const paragraphLine = lines[index] ?? '';
      if (
        paragraphLine.trim() === '' ||
        (paragraph.length > 0 && isBlockStart(paragraphLine))
      ) {
        break;
      }
      const setext = /^ {0,3}(=+|-+)\s*$/.exec(lines[index + 1] ?? '');
      if (setext?.[1]) {
        const level = setext[1].startsWith('=') ? 1 : 2;
        paragraph.push(paragraphLine);
        blocks.push(
          `<h${level}>${renderInline(paragraph.join('\n').trim())}</h${level}>`
        );
        paragraph.length = 0;
        index += 2;
        break;
      }
      paragraph.push(paragraphLine.replace(/^ {1,3}/, ''));
      index += 1;
    }
    if (paragraph.length > 0) {
      blocks.push(`<p>${renderInline(paragraph.join('\n'))}</p>`);
    }
  }
  return blocks.join('\n');
};

export const markdownToHtml = (markdown: string) =>
  renderBlocks(
    markdown.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')
  );
