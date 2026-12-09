export type Segment = { em: boolean; text: string; lang?: string };

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const LANG_RUN = /\[\[([a-zA-Z-]+):([^\]]+)\]\]/g;

function splitLang(part: string, em: boolean): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of part.matchAll(LANG_RUN)) {
    if (m.index > last) out.push({ em, text: part.slice(last, m.index) });
    out.push({ em, text: m[2] ?? "", lang: m[1] });
    last = m.index + m[0].length;
  }
  if (last < part.length) out.push({ em, text: part.slice(last) });
  return out;
}

export function parse(str: string): Segment[][] {
  return str
    .normalize("NFC")
    .split("\n")
    .map((line) =>
      line
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .flatMap((part) =>
          part.length > 2 && part.startsWith("*") && part.endsWith("*")
            ? splitLang(part.slice(1, -1), true)
            : splitLang(part, false),
        ),
    );
}

export function wrapSegment(seg: Segment, inner: string): string {
  const tagged = seg.lang ? `<span lang="${escapeHtml(seg.lang)}">${inner}</span>` : inner;
  return seg.em ? `<em>${tagged}</em>` : tagged;
}

export function renderSegments(segs: Segment[]): string {
  return segs.map((s) => wrapSegment(s, escapeHtml(s.text))).join("");
}

export function renderHTML(str: string): string {
  const lines = parse(str).map(renderSegments);
  if (lines.length === 1) return lines[0] ?? "";
  return lines.map((l) => `<span class="ln">${l}</span>`).join(" ");
}

export function plain(str: string): string {
  return str.replace(LANG_RUN, "$2").replace(/\*/g, "").replace(/\n/g, " ");
}
