// Puts a built page's script and stylesheet inside it, and checks the result against what a
// SharePoint HTML page allows (sharepoint/README.md, "Requirements").

/** The 10 MB limit of an HTML file in Site Pages. */
export const MAX_BYTES = 10 * 1024 * 1024;

const SCRIPT = /<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g;
const STYLE = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/g;

/**
 * The page with each local <script src> and <link rel="stylesheet"> replaced by its content.
 * `read(path)` gives a file's text; a "</script" or "</style" inside it is escaped, so it cannot end
 * the element early.
 */
export function inlineAssets(html, read) {
  const local = (p) => {
    if (/^[a-z]+:|^\/\//i.test(p)) throw new Error(`not a local file: ${p}`);
    return p.replace(/^\.?\//, '');
  };
  // Each file's text on its own lines between the tags, so the page reads as code.
  const body = (text, end) => `\n${text.trim().replace(new RegExp(`</${end}`, 'gi'), `<\\/${end}`)}\n`;
  return html
    .replace(SCRIPT, (_, src) => `<script type="module">${body(read(local(src)), 'script')}</script>`)
    .replace(STYLE, (_, href) => `<style>${body(read(local(href)), 'style')}</style>`);
}

/** What in the page breaks a rule of a SharePoint HTML page; [] when nothing does. */
export function pageProblems(html) {
  const out = [];
  const bytes = Buffer.byteLength(html, 'utf8');
  if (bytes > MAX_BYTES) out.push(`${bytes} bytes, over the ${MAX_BYTES} limit`);
  if (/<script\b[^>]*\bsrc=/i.test(html)) out.push('a script loaded from a file');
  if (/<link\b[^>]*\brel="(?:stylesheet|modulepreload|preload)"/i.test(html)) out.push('a stylesheet or preload loaded from a file');
  if (/<iframe\b/i.test(html)) out.push('an iframe');
  if (!/<meta charset="utf-8"/i.test(html)) out.push('no <meta charset="UTF-8">');
  if (html.includes('/yahoo/')) out.push('the price download is still in the page');
  return out;
}
