export type Segment = { em: boolean; text: string };

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function parse(str: string): Segment[][] {
  return str
    .normalize("NFC")
    .split("\n")
    .map((line) =>
      line
        .split(/(\*[^*]+\*)/)
        .filter(Boolean)
        .map((part) =>
          part.length > 2 && part.startsWith("*") && part.endsWith("*")
            ? { em: true, text: part.slice(1, -1) }
            : { em: false, text: part },
        ),
    );
}

export function renderSegments(segs: Segment[]): string {
  return segs.map((s) => (s.em ? `<em>${escapeHtml(s.text)}</em>` : escapeHtml(s.text))).join("");
}

export function renderHTML(str: string): string {
  const lines = parse(str).map(renderSegments);
  if (lines.length === 1) return lines[0] ?? "";
  return lines.map((l) => `<span class="ln">${l}</span>`).join(" ");
}

export function plain(str: string): string {
  return str.replace(/\*/g, "").replace(/\n/g, " ");
}
