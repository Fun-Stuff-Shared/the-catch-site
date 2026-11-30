import { parseFragment } from 'parse5';
function* nodes(node) { yield node; for (const child of node.childNodes ?? []) yield* nodes(child); }
const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name);

export function catchHeadingLabels(html) {
  if (!html.includes('the-catch')) return [];
  const failures = [];
  for (const panel of nodes(parseFragment(html))) {
    if (!hasClass(panel, 'the-catch')) continue;
    const label = panel.childNodes?.find(node => hasClass(node, 'tt-label'));
    if (label && label.tagName !== 'h2') failures.push(label.tagName);
  }
  return failures;
}

export function headingCitations(html) {
  const failures = [];
  for (const [heading] of html.matchAll(/<h([1-4])\b[^>]*>[\s\S]*?<\/h\1>/gi)) {
    if (!/<sup\b|<a\b/i.test(heading)) continue;
    const cited = [...nodes(parseFragment(heading))].some(node => node.tagName === 'sup' ||
      (node.tagName === 'a' && (attr(node, 'href')?.startsWith('#src-') || attr(node, 'data-record-href') !== undefined || attr(node, 'data-claim') !== undefined)));
    if (cited) failures.push(heading);
  }
  return failures;
}
