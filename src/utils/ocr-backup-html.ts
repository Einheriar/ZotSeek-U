/**
 * Pure parser, validator, and builder for ZotSeek-U OCR Backup HTML (v1).
 *
 * Contract: docs/OCR_BACKUP_FORMAT.md
 * Zero Zotero runtime dependencies so Node unit tests cover every boundary.
 */

export const OCR_BACKUP_FORMAT_VERSION = '1';
export const OCR_BACKUP_META_VERSION = 'zotseek-ocr-backup-version';
export const OCR_BACKUP_META_SOURCE_PDF = 'zotseek-source-pdf';
export const OCR_BACKUP_META_SOURCE_PARENT = 'zotseek-source-parent';
export const OCR_BACKUP_META_PAGES_TOTAL = 'zotseek-pages-total';
export const OCR_BACKUP_META_FT_SHA256 = 'zotseek-ft-sha256';
export const OCR_BACKUP_META_OCR_MODEL = 'zotseek-ocr-model';
export const OCR_BACKUP_META_UPDATED_AT = 'zotseek-updated-at';
export const OCR_BACKUP_META_SOURCE_PDF_SHA256 = 'zotseek-source-pdf-sha256';

const ZOTERO_KEY_RE = /^[A-Z0-9]{8}$/i;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

export interface OcrBackupHtmlMeta {
  version: '1';
  sourcePdfKey: string;
  sourceParentKey: string;
  pagesTotal: number;
  ftSha256: string;
  ocrModel?: string;
  updatedAt?: string;
  sourcePdfSha256?: string;
}

export type OcrBackupParseErrorCode =
  | 'not_ocr_backup'
  | 'unsupported_version'
  | 'invalid_meta'
  | 'invalid_json_slot'
  | 'missing_pages_container'
  | 'invalid_page_sequence'
  | 'empty_content'
  | 'sha256_mismatch';

export interface OcrBackupParseSuccess {
  ok: true;
  meta: OcrBackupHtmlMeta;
  pages: string[];
  rawContent: string;
  source: 'json-slot' | 'dom-sections';
}

export interface OcrBackupParseFailure {
  ok: false;
  code: OcrBackupParseErrorCode;
  message: string;
  meta?: Partial<OcrBackupHtmlMeta>;
}

export type OcrBackupParseResult = OcrBackupParseSuccess | OcrBackupParseFailure;

export interface BuildOcrBackupHtmlInput {
  sourcePdfKey: string;
  sourceParentKey: string;
  pages: string[];
  ocrModel?: string;
  updatedAt?: string;
  sourcePdfSha256?: string;
  lang?: string;
  includeJsonSlot?: boolean;
}

export function defaultOcrBackupTitle(pdfKey: string): string {
  return `OCR Backup [${pdfKey.trim().toUpperCase()}]`;
}

export function defaultOcrBackupFilename(pdfKey: string): string {
  return `${defaultOcrBackupTitle(pdfKey)}.html`;
}

export function isHtmlAttachmentContentType(contentType: unknown): boolean {
  if (typeof contentType !== 'string') return false;
  const normalized = contentType.trim().toLowerCase().split(';')[0].trim();
  return normalized === 'text/html' || normalized === 'application/xhtml+xml';
}

/**
 * Fast head-marker check before full parsing so unrelated large HTML snapshots
 * can be skipped cleanly without losing support for renamed OCR backup files.
 */
export function hasOcrBackupHeadMarker(htmlPrefix: string): boolean {
  return htmlPrefix.toLowerCase().includes(OCR_BACKUP_META_VERSION);
}

export function normalizePageLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(value: string): string {
  return escapeHtmlText(value).replace(/"/g, '&quot;');
}

/** Single-pass HTML entity decoder so double-escaped literals stay intact. */
export function unescapeHtmlText(text: string): string {
  return text.replace(
    /&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos|nbsp);/g,
    (match, entity: string) => {
      switch (entity) {
        case 'amp': return '&';
        case 'lt': return '<';
        case 'gt': return '>';
        case 'quot': return '"';
        case 'apos': return "'";
        case 'nbsp': return '\u00a0';
        default: {
          if (entity.startsWith('#x') || entity.startsWith('#X')) {
            const cp = parseInt(entity.slice(2), 16);
            return isValidCodePoint(cp) ? String.fromCodePoint(cp) : match;
          }
          if (entity.startsWith('#')) {
            const cp = parseInt(entity.slice(1), 10);
            return isValidCodePoint(cp) ? String.fromCodePoint(cp) : match;
          }
          return match;
        }
      }
    },
  );
}

function isValidCodePoint(cp: number): boolean {
  return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff;
}

export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  const bytes = typeof input === 'string'
    ? new TextEncoder().encode(input)
    : input;
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WebCrypto SHA-256 is unavailable in this runtime.');
  }
  const buffer = bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
    ? bytes.buffer
    : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const digest = await subtle.digest('SHA-256', buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

interface ParsedTag {
  name: string;
  attrs: Record<string, string>;
  closing: boolean;
  selfClosing: boolean;
  start: number;
  end: number;
}

/**
 * Parse one HTML tag starting at `startIndex` (which must point to '<').
 * Handles single-quoted, double-quoted, and unquoted attribute values without
 * terminating early on '>' inside quoted attributes.
 */
function readTag(html: string, startIndex: number): ParsedTag | null {
  if (html[startIndex] !== '<') return null;
  const len = html.length;
  let i = startIndex + 1;
  if (i >= len) return null;

  // Skip comments, DOCTYPE, processing instructions
  if (html[i] === '!' || html[i] === '?') return null;

  let closing = false;
  if (html[i] === '/') {
    closing = true;
    i++;
  }

  const nameStart = i;
  while (i < len && /[A-Za-z0-9:-]/.test(html[i])) i++;
  if (i === nameStart) return null;
  const name = html.slice(nameStart, i).toLowerCase();

  const attrs: Record<string, string> = {};
  let selfClosing = false;

  while (i < len) {
    while (i < len && /\s/.test(html[i])) i++;
    if (i >= len) return null;
    if (html[i] === '>') {
      return { name, attrs, closing, selfClosing, start: startIndex, end: i + 1 };
    }
    if (html[i] === '/' && html[i + 1] === '>') {
      selfClosing = true;
      return { name, attrs, closing, selfClosing, start: startIndex, end: i + 2 };
    }

    const attrStart = i;
    while (i < len && !/[\s=/>]/.test(html[i])) i++;
    if (i === attrStart) {
      i++;
      continue;
    }
    const attrName = html.slice(attrStart, i).toLowerCase();
    while (i < len && /\s/.test(html[i])) i++;

    let attrValue = '';
    if (html[i] === '=') {
      i++;
      while (i < len && /\s/.test(html[i])) i++;
      if (html[i] === '"' || html[i] === "'") {
        const quote = html[i++];
        const valStart = i;
        while (i < len && html[i] !== quote) i++;
        if (i >= len) return null;
        attrValue = unescapeHtmlText(html.slice(valStart, i));
        i++;
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(html[i])) i++;
        attrValue = unescapeHtmlText(html.slice(valStart, i));
      }
    }
    attrs[attrName] = attrValue;
  }

  return null;
}

function hasClass(attrs: Record<string, string>, className: string): boolean {
  const raw = attrs.class;
  if (!raw) return false;
  return raw.split(/\s+/).includes(className);
}

/** Find the inner HTML slice of an element whose opening tag has already been read. */
function findElementInnerHtml(html: string, openTag: ParsedTag): { inner: string; endIndex: number } | null {
  if (openTag.selfClosing) return { inner: '', endIndex: openTag.end };
  const targetName = openTag.name;
  let depth = 1;
  let pos = openTag.end;

  while (pos < html.length) {
    const nextLt = html.indexOf('<', pos);
    if (nextLt === -1) return null;

    if (html.startsWith('<!--', nextLt)) {
      const commentEnd = html.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) return null;
      pos = commentEnd + 3;
      continue;
    }

    const tag = readTag(html, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }

    if (tag.name === targetName) {
      if (tag.closing) {
        depth--;
        if (depth === 0) {
          return { inner: html.slice(openTag.end, tag.start), endIndex: tag.end };
        }
      } else if (!tag.selfClosing) {
        depth++;
      }
    }
    pos = tag.end;
  }

  return null;
}

function extractHeadMeta(html: string): Record<string, string> {
  const meta: Record<string, string> = {};
  let pos = 0;

  while (pos < html.length) {
    const nextLt = html.indexOf('<', pos);
    if (nextLt === -1) break;
    if (html.startsWith('<!--', nextLt)) {
      const commentEnd = html.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) break;
      pos = commentEnd + 3;
      continue;
    }
    const tag = readTag(html, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }
    if (tag.name === 'body' && !tag.closing) break;
    if (tag.name === 'meta' && !tag.closing) {
      const name = tag.attrs.name?.trim().toLowerCase();
      if (name && Object.prototype.hasOwnProperty.call(tag.attrs, 'content')) {
        meta[name] = tag.attrs.content;
      }
    }
    pos = tag.end;
  }

  return meta;
}

function extractJsonPagesSlot(html: string): { found: boolean; rawJson?: string } {
  let pos = 0;
  while (pos < html.length) {
    const nextLt = html.indexOf('<', pos);
    if (nextLt === -1) break;
    if (html.startsWith('<!--', nextLt)) {
      const commentEnd = html.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) break;
      pos = commentEnd + 3;
      continue;
    }
    const tag = readTag(html, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }
    if (
      tag.name === 'script' &&
      !tag.closing &&
      tag.attrs.id === 'zotseek-ocr-pages-json' &&
      (tag.attrs.type || '').trim().toLowerCase() === 'application/json'
    ) {
      const closeIndex = html.toLowerCase().indexOf('</script>', tag.end);
      if (closeIndex === -1) return { found: true, rawJson: undefined };
      return { found: true, rawJson: html.slice(tag.end, closeIndex) };
    }
    pos = tag.end;
  }
  return { found: false };
}

function extractMainPagesInnerHtml(html: string): string | null {
  let pos = 0;
  while (pos < html.length) {
    const nextLt = html.indexOf('<', pos);
    if (nextLt === -1) break;
    if (html.startsWith('<!--', nextLt)) {
      const commentEnd = html.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) break;
      pos = commentEnd + 3;
      continue;
    }
    const tag = readTag(html, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }
    if (tag.name === 'main' && !tag.closing && tag.attrs.id === 'zotseek-ocr-pages') {
      const slice = findElementInnerHtml(html, tag);
      return slice ? slice.inner : null;
    }
    pos = tag.end;
  }
  return null;
}

function extractPageSections(mainInner: string): Array<{ page: number; text: string }> | null {
  const entries: Array<{ page: number; text: string }> = [];
  let pos = 0;

  while (pos < mainInner.length) {
    const nextLt = mainInner.indexOf('<', pos);
    if (nextLt === -1) break;
    if (mainInner.startsWith('<!--', nextLt)) {
      const commentEnd = mainInner.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) return null;
      pos = commentEnd + 3;
      continue;
    }
    const tag = readTag(mainInner, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }
    if (tag.name === 'section' && !tag.closing && hasClass(tag.attrs, 'ocr-page')) {
      const sectionSlice = findElementInnerHtml(mainInner, tag);
      if (!sectionSlice) return null;

      const rawPage = tag.attrs['data-page']?.trim() || '';
      if (!/^[1-9]\d*$/.test(rawPage)) return null;
      const page = Number(rawPage);

      const textDiv = extractFirstPageTextDiv(sectionSlice.inner);
      if (textDiv === null) return null;
      entries.push({ page, text: textDiv });
      pos = sectionSlice.endIndex;
      continue;
    }
    pos = tag.end;
  }

  return entries;
}

function extractFirstPageTextDiv(sectionInner: string): string | null {
  let pos = 0;
  while (pos < sectionInner.length) {
    const nextLt = sectionInner.indexOf('<', pos);
    if (nextLt === -1) break;
    if (sectionInner.startsWith('<!--', nextLt)) {
      const commentEnd = sectionInner.indexOf('-->', nextLt + 4);
      if (commentEnd === -1) return null;
      pos = commentEnd + 3;
      continue;
    }
    const tag = readTag(sectionInner, nextLt);
    if (!tag) {
      pos = nextLt + 1;
      continue;
    }
    if (tag.name === 'div' && !tag.closing && hasClass(tag.attrs, 'ocr-page-text')) {
      const divSlice = findElementInnerHtml(sectionInner, tag);
      if (!divSlice) return null;
      return unescapeHtmlText(divSlice.inner);
    }
    pos = tag.end;
  }
  return null;
}

export async function parseAndVerifyOcrBackupHtml(html: string): Promise<OcrBackupParseResult> {
  const rawMeta = extractHeadMeta(html);
  const rawVersion = rawMeta[OCR_BACKUP_META_VERSION]?.trim();
  if (!rawVersion) {
    return {
      ok: false,
      code: 'not_ocr_backup',
      message: 'HTML attachment does not declare zotseek-ocr-backup-version metadata.',
    };
  }
  if (rawVersion !== OCR_BACKUP_FORMAT_VERSION) {
    return {
      ok: false,
      code: 'unsupported_version',
      message: `Unsupported OCR Backup HTML version "${rawVersion}". Expected "${OCR_BACKUP_FORMAT_VERSION}".`,
    };
  }

  const sourcePdfKey = (rawMeta[OCR_BACKUP_META_SOURCE_PDF] || '').trim().toUpperCase();
  const sourceParentKey = (rawMeta[OCR_BACKUP_META_SOURCE_PARENT] || '').trim().toUpperCase();
  const rawPagesTotal = (rawMeta[OCR_BACKUP_META_PAGES_TOTAL] || '').trim();
  const ftSha256 = (rawMeta[OCR_BACKUP_META_FT_SHA256] || '').trim().toLowerCase();
  const ocrModel = rawMeta[OCR_BACKUP_META_OCR_MODEL]?.trim() || undefined;
  const updatedAt = rawMeta[OCR_BACKUP_META_UPDATED_AT]?.trim() || undefined;
  const rawSourcePdfSha256 = rawMeta[OCR_BACKUP_META_SOURCE_PDF_SHA256]?.trim().toLowerCase() || undefined;

  const partialMeta: Partial<OcrBackupHtmlMeta> = {
    version: '1',
    ...(sourcePdfKey ? { sourcePdfKey } : {}),
    ...(sourceParentKey ? { sourceParentKey } : {}),
    ...(rawPagesTotal && /^[1-9]\d*$/.test(rawPagesTotal) ? { pagesTotal: Number(rawPagesTotal) } : {}),
    ...(ftSha256 ? { ftSha256 } : {}),
    ...(ocrModel ? { ocrModel } : {}),
    ...(updatedAt ? { updatedAt } : {}),
    ...(rawSourcePdfSha256 ? { sourcePdfSha256: rawSourcePdfSha256 } : {}),
  };

  if (!ZOTERO_KEY_RE.test(sourcePdfKey)) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML is missing a valid 8-character zotseek-source-pdf key.',
      meta: partialMeta,
    };
  }
  if (!ZOTERO_KEY_RE.test(sourceParentKey)) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML is missing a valid 8-character zotseek-source-parent key.',
      meta: partialMeta,
    };
  }
  if (!/^[1-9]\d*$/.test(rawPagesTotal)) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML is missing a positive integer zotseek-pages-total value.',
      meta: partialMeta,
    };
  }
  const pagesTotal = Number(rawPagesTotal);
  if (!Number.isSafeInteger(pagesTotal) || pagesTotal <= 0) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML zotseek-pages-total is not a valid page count.',
      meta: partialMeta,
    };
  }
  if (!SHA256_HEX_RE.test(ftSha256)) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML is missing a valid 64-character lowercase hex zotseek-ft-sha256.',
      meta: partialMeta,
    };
  }
  if (rawSourcePdfSha256 !== undefined && !SHA256_HEX_RE.test(rawSourcePdfSha256)) {
    return {
      ok: false,
      code: 'invalid_meta',
      message: 'OCR Backup HTML zotseek-source-pdf-sha256 must be a 64-character lowercase hex string.',
      meta: partialMeta,
    };
  }

  const meta: OcrBackupHtmlMeta = {
    version: '1',
    sourcePdfKey,
    sourceParentKey,
    pagesTotal,
    ftSha256,
    ...(ocrModel ? { ocrModel } : {}),
    ...(updatedAt ? { updatedAt } : {}),
    ...(rawSourcePdfSha256 ? { sourcePdfSha256: rawSourcePdfSha256 } : {}),
  };

  let pages: string[];
  let source: 'json-slot' | 'dom-sections';

  const jsonSlot = extractJsonPagesSlot(html);
  if (jsonSlot.found) {
    if (jsonSlot.rawJson === undefined) {
      return {
        ok: false,
        code: 'invalid_json_slot',
        message: 'OCR Backup HTML JSON reserve slot is unclosed.',
        meta,
      };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonSlot.rawJson);
    } catch {
      return {
        ok: false,
        code: 'invalid_json_slot',
        message: 'OCR Backup HTML JSON reserve slot could not be parsed.',
        meta,
      };
    }
    if (!Array.isArray(parsed) || !parsed.every(entry => typeof entry === 'string')) {
      return {
        ok: false,
        code: 'invalid_json_slot',
        message: 'OCR Backup HTML JSON reserve slot must be an array of page strings.',
        meta,
      };
    }
    if (parsed.length !== pagesTotal) {
      return {
        ok: false,
        code: 'invalid_page_sequence',
        message: `OCR Backup HTML JSON slot contains ${parsed.length} pages, expected ${pagesTotal}.`,
        meta,
      };
    }
    pages = parsed;
    source = 'json-slot';
  } else {
    const mainInner = extractMainPagesInnerHtml(html);
    if (mainInner === null) {
      return {
        ok: false,
        code: 'missing_pages_container',
        message: 'OCR Backup HTML is missing <main id="zotseek-ocr-pages">.',
        meta,
      };
    }
    const sections = extractPageSections(mainInner);
    if (!sections || sections.length === 0) {
      return {
        ok: false,
        code: 'invalid_page_sequence',
        message: 'OCR Backup HTML contains malformed or missing .ocr-page sections.',
        meta,
      };
    }
    if (sections.length !== pagesTotal) {
      return {
        ok: false,
        code: 'invalid_page_sequence',
        message: `OCR Backup HTML contains ${sections.length} page sections, expected ${pagesTotal}.`,
        meta,
      };
    }
    sections.sort((a, b) => a.page - b.page);
    for (let i = 0; i < pagesTotal; i++) {
      if (sections[i].page !== i + 1) {
        return {
          ok: false,
          code: 'invalid_page_sequence',
          message: `OCR Backup HTML page numbering must cover 1..${pagesTotal} without gaps or duplicates.`,
          meta,
        };
      }
    }
    pages = sections.map(section => section.text);
    source = 'dom-sections';
  }

  if (!pages.some(page => page.trim().length > 0)) {
    return {
      ok: false,
      code: 'empty_content',
      message: 'OCR Backup HTML contains no non-whitespace text across all pages.',
      meta,
    };
  }

  const rawContent = pages.join('\f');
  const actualSha256 = await sha256Hex(rawContent);
  if (actualSha256 !== ftSha256) {
    return {
      ok: false,
      code: 'sha256_mismatch',
      message: `OCR Backup HTML content SHA-256 mismatch (expected ${ftSha256}, computed ${actualSha256}).`,
      meta,
    };
  }

  return {
    ok: true,
    meta,
    pages,
    rawContent,
    source,
  };
}

/** Build a canonical v1 OCR Backup HTML document for tests and fixtures. */
export async function buildOcrBackupHtml(input: BuildOcrBackupHtmlInput): Promise<{
  html: string;
  sha256: string;
  rawContent: string;
  pagesTotal: number;
}> {
  const sourcePdfKey = input.sourcePdfKey.trim().toUpperCase();
  const sourceParentKey = input.sourceParentKey.trim().toUpperCase();
  if (!ZOTERO_KEY_RE.test(sourcePdfKey)) throw new Error('sourcePdfKey must be an 8-character Zotero key.');
  if (!ZOTERO_KEY_RE.test(sourceParentKey)) throw new Error('sourceParentKey must be an 8-character Zotero key.');
  if (!Array.isArray(input.pages) || input.pages.length === 0) {
    throw new Error('pages must be a non-empty string array.');
  }

  const normalizedPages = input.pages.map(normalizePageLineEndings);
  const rawContent = normalizedPages.join('\f');
  const sha256 = await sha256Hex(rawContent);
  const pagesTotal = normalizedPages.length;
  const lang = input.lang || 'zh-CN';
  const title = defaultOcrBackupTitle(sourcePdfKey);

  const metaLines = [
    `  <meta name="${OCR_BACKUP_META_VERSION}" content="${OCR_BACKUP_FORMAT_VERSION}">`,
    `  <meta name="${OCR_BACKUP_META_SOURCE_PDF}" content="${escapeHtmlAttr(sourcePdfKey)}">`,
    `  <meta name="${OCR_BACKUP_META_SOURCE_PARENT}" content="${escapeHtmlAttr(sourceParentKey)}">`,
    `  <meta name="${OCR_BACKUP_META_PAGES_TOTAL}" content="${pagesTotal}">`,
    `  <meta name="${OCR_BACKUP_META_FT_SHA256}" content="${sha256}">`,
  ];
  if (input.ocrModel) {
    metaLines.push(`  <meta name="${OCR_BACKUP_META_OCR_MODEL}" content="${escapeHtmlAttr(input.ocrModel)}">`);
  }
  if (input.updatedAt) {
    metaLines.push(`  <meta name="${OCR_BACKUP_META_UPDATED_AT}" content="${escapeHtmlAttr(input.updatedAt)}">`);
  }
  if (input.sourcePdfSha256) {
    metaLines.push(`  <meta name="${OCR_BACKUP_META_SOURCE_PDF_SHA256}" content="${escapeHtmlAttr(input.sourcePdfSha256.toLowerCase())}">`);
  }

  const sections = normalizedPages.map(
    (pageText, idx) =>
      `    <section class="ocr-page" data-page="${idx + 1}"><div class="ocr-page-text">${escapeHtmlText(pageText)}</div></section>`,
  );

  // Escape '</' inside JSON script slot so literal '</script>' in OCR text never closes the tag early.
  const jsonSlotLine = input.includeJsonSlot
    ? `\n  <script type="application/json" id="zotseek-ocr-pages-json">${JSON.stringify(normalizedPages).replace(/<\//g, '<\\/')}</script>`
    : '';

  const html = [
    '<!DOCTYPE html>',
    `<html lang="${escapeHtmlAttr(lang)}">`,
    '<head>',
    '  <meta charset="UTF-8">',
    `  <title>${escapeHtmlText(title)}</title>`,
    ...metaLines,
    '  <style>',
    '    body { max-width: 820px; margin: 2rem auto; padding: 0 1.25rem; font: 15px/1.75 system-ui, sans-serif; color: #1f2328; background: #fff; }',
    '    .ocr-page { margin-bottom: 2rem; padding-top: 1.25rem; border-top: 1px solid #d0d7de; }',
    '    .ocr-page::before { content: "Page " attr(data-page); display: block; margin-bottom: 0.5rem; font-size: 12px; color: #57606a; font-family: ui-monospace, monospace; }',
    '    .ocr-page-text { white-space: pre-wrap; word-break: break-word; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <main id="zotseek-ocr-pages">',
    ...sections,
    `  </main>${jsonSlotLine}`,
    '</body>',
    '</html>',
    '',
  ].join('\n');

  return { html, sha256, rawContent, pagesTotal };
}
