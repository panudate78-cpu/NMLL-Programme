export interface InlineTextSegment {
  text: string;
  bold: boolean;
  italic: boolean;
}

/** Parse the builder's small inline format: **bold**, *italic*, and ***both***. */
export function parseInlineText(line: string): InlineTextSegment[] {
  const segments: InlineTextSegment[] = [];
  const pattern = /\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*/g;
  let cursor = 0;

  for (const match of line.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > cursor) segments.push({ text: line.slice(cursor, start), bold: false, italic: false });

    const token = match[0];
    const both = token.startsWith("***");
    const bold = both || token.startsWith("**");
    const italic = both || !bold;
    const trim = both ? 3 : bold ? 2 : 1;
    segments.push({ text: token.slice(trim, -trim), bold, italic });
    cursor = start + token.length;
  }

  if (cursor < line.length) segments.push({ text: line.slice(cursor), bold: false, italic: false });
  return segments;
}
