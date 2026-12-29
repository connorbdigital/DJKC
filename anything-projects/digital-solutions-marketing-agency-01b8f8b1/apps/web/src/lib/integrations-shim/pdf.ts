// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import { isRecord, messageResponse, readJsonBody } from './http';
import { markdownToHtml } from './markdown';
import { proxyRapidApi } from './passthrough';

const YAKPDF_SLUG = 'yakpdf';
const YAKPDF_URL = `https://${YAKPDF_SLUG}.p.rapidapi.com/pdf`;
const GITHUB_MARKDOWN_CSS_URL =
  'https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.1/github-markdown-light.css';

const parseMarkdownRequest = (body: unknown) => {
  if (!isRecord(body) || typeof body.markdown !== 'string') {
    return null;
  }
  if (body.styles !== undefined && typeof body.styles !== 'string') {
    return null;
  }
  return {
    markdown: body.markdown,
    styles: typeof body.styles === 'string' ? body.styles : null,
  };
};

/**
 * Mirrors Anything's markdown route: without custom styles the HTML is
 * wrapped in a `markdown-body` page styled with GitHub's markdown CSS;
 * with them, only the converted body is sent along with those styles.
 */
const buildYakPdfBody = ({
  markdown,
  styles,
}: {
  markdown: string;
  styles: string | null;
}) => {
  const body = markdownToHtml(markdown);
  const html = styles
    ? body
    : `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body class="markdown-body">
    ${body}
  </body>
</html>
`;
  return {
    source: { html },
    styles: styles ? [{ content: styles }] : [{ url: GITHUB_MARKDOWN_CSS_URL }],
  };
};

const markdownToPdf = async ({
  request,
  apiKey,
  signal,
}: {
  request: Request;
  apiKey: string;
  signal: AbortSignal;
}) => {
  const parsed = parseMarkdownRequest(await readJsonBody(request));
  if (!parsed) {
    return messageResponse({ message: 'Invalid Input', status: 400 });
  }
  const upstream = await exportFetch(YAKPDF_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-RapidAPI-Key': apiKey,
      'X-RapidAPI-Host': `${YAKPDF_SLUG}.p.rapidapi.com`,
    },
    body: JSON.stringify(buildYakPdfBody(parsed)),
    signal,
  });
  if (!upstream.ok) {
    console.error(
      `[integrations] pdf-generation: yakpdf responded ${upstream.status}`
    );
  }
  // Anything returned yakpdf's response as-is, errors included.
  const contentType = upstream.headers.get('content-type');
  return new Response(upstream.body, {
    status: upstream.status,
    headers: contentType ? { 'content-type': contentType } : {},
  });
};

/**
 * `/integrations/pdf-generation/markdown-to-pdf` converts markdown here and
 * renders it with yakpdf; any other subpath (the documented `/pdf`) is
 * forwarded to yakpdf on RapidAPI unchanged.
 */
export const generatePdf = ({
  request,
  subpath,
  apiKey,
  signal,
}: {
  request: Request;
  subpath: string[];
  apiKey: string;
  signal: AbortSignal;
}) =>
  subpath[0] === 'markdown-to-pdf'
    ? markdownToPdf({ request, apiKey, signal })
    : proxyRapidApi({
        request,
        apiKey,
        rapidApiSlug: YAKPDF_SLUG,
        headers: { 'content-type': 'application/json' },
        bodyKind: 'text',
        subpath,
        signal,
      });

import { exportFetch as exportFetch } from "../export-server-fetch";
