import type { ReactNode } from 'react';

// Intentionally limited markup. Model text never becomes HTML, links, or image URLs.
function inline(line: string) {
  return line
    .replace(/\\\*/g, '*')
    .split(/\*\*([^*\n]+)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

export default function ReplyText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; start: number; items: string[] } | undefined;
  const flush = () => {
    if (!list) return;
    const items = list.items.map((item, i) => <li key={i}>{inline(item)}</li>);
    const key = blocks.length;
    blocks.push(
      list.ordered ? (
        <ol key={key} start={list.start}>
          {items}
        </ol>
      ) : (
        <ul key={key}>{items}</ul>
      )
    );
    list = undefined;
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^\*\*(\d{1,5}[.)])\*\*\s+/, '$1 ');
    if (!line) continue;
    const item = line.match(/^(?:(\d{1,5})\\?[.)]|[-*•+])\s+(.+)$/);
    if (!item) {
      if (list && /^\s{2}/.test(raw)) {
        list.items[list.items.length - 1] += ' ' + line;
        continue;
      }
      flush();
      blocks.push(<p key={blocks.length}>{inline(line)}</p>);
      continue;
    }
    const ordered = !!item[1];
    if (list && list.ordered !== ordered) flush();
    list ??= { ordered, start: Number(item[1] || 1), items: [] };
    list.items.push(item[2]);
  }
  flush();
  return <div className="mm-reply">{blocks}</div>;
}
