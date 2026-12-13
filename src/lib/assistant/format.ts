/*
  Turns the assistant's plain-text reply into simple blocks (paragraphs and bullet lists with bold)
  for React to render as text. Never produces HTML strings, so model output can't inject markup.
*/
export type Span = { text: string; bold: boolean };
export type Block = { kind: "p"; spans: Span[] } | { kind: "ul" | "ol"; items: Span[][] } | { kind: "h"; spans: Span[] };

export function spans(line: string): Span[] {
  const out: Span[] = [];
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    const bold = part.startsWith("**") && part.endsWith("**") && part.length > 4;
    out.push({ text: bold ? part.slice(2, -2) : part, bold });
  }
  return out;
}

export function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ kind: "p", spans: spans(para.join(" ")) });
    para = [];
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (bullet || numbered) {
      flush();
      const kind = bullet ? "ul" : "ol";
      const last = blocks.at(-1);
      const item = spans((bullet ?? numbered)![1]);
      if (last && last.kind === kind) last.items.push(item);
      else blocks.push({ kind, items: [item] });
    } else if (heading) {
      flush();
      blocks.push({ kind: "h", spans: spans(heading[1]) });
    } else para.push(line);
  }
  flush();
  return blocks;
}
