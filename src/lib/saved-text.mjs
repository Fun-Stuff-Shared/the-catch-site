import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

export const KINDS = {
  ".pdf": "PDF document", ".xlsx": "spreadsheet", ".xls": "spreadsheet",
  ".mp4": "video file", ".webm": "video file", ".mov": "video file",
  ".wav": "audio file", ".mp3": "audio file", ".m4a": "audio file", ".opus": "audio file", ".ogg": "audio file",
  ".png": "image", ".jpg": "image", ".jpeg": "image", ".gif": "image", ".webp": "image",
};

const article = (kind) => (/^[aeiou]/i.test(kind) ? "an" : "a");
const megabytes = (bytes) => `${(bytes / 1_000_000).toFixed(1).replace(/\.0$/, "")} MB`;

// Saved sources live in object storage; the build's pull-sources stage puts each back beside its .sha256 pointer,
// except files of the kinds above, which a page shows only by their size, recorded in the pointer.
function local(root, path) {
  const full = join(root, path);
  if (!existsSync(full) && existsSync(`${full}.sha256`)) throw new Error(`${path} is a stored source this copy has not fetched; run node scripts/sources-r2.mjs pull`);
  return full;
}

function size(root, path) {
  const full = join(root, path);
  if (existsSync(full) || !existsSync(`${full}.sha256`)) return statSync(local(root, path)).size;
  const m = /^[0-9a-f]{64} (\d+)$/.exec(readFileSync(`${full}.sha256`, "utf8").trim());
  if (!m) throw new Error(`${path}.sha256 does not hold a sha256 and a size`);
  return Number(m[1]);
}

// Records pin the document as served. A page cannot show a video, a PDF, or a spreadsheet as
// text, so for those the saved text is the text version made from the file, and the page says so.
export function savedText(record, root = process.cwd()) {
  if (!record.pinned_path) return null;
  const kind = KINDS[extname(record.pinned_path).toLowerCase()];
  if (!kind) return { text: readFileSync(local(root, record.pinned_path), "utf8"), kind: null, note: null };
  const bytes = size(root, record.pinned_path);
  const text = record.text_path ? readFileSync(local(root, record.text_path), "utf8") : null;
  const note = text
    ? `The saved file is ${article(kind)} ${kind} of ${megabytes(bytes)}. What follows is the text taken from it, which is the text the story quotes.`
    : `The saved file is ${article(kind)} ${kind} of ${megabytes(bytes)} and has no text version.`;
  return { text, kind, note };
}
