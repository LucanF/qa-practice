// A very small Markdown: **bold**, `code`, [[word]] with a tooltip, lists and code blocks. Builds React nodes, never raw HTML.
import { Fragment } from 'react';
import Word from './Word.jsx';

const inline = (text) => text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g).map((s, i) => {
  if (/^`[^`]+`$/.test(s)) return <code key={i}>{s.slice(1, -1)}</code>;
  if (/^\*\*[^*]+\*\*$/.test(s)) return <strong key={i}>{inline(s.slice(2, -2))}</strong>;
  if (/^\[\[.+\]\]$/.test(s)) { const [text, key] = s.slice(2, -2).split('|'); return <Word key={i} name={key || text}>{text}</Word>; }
  return <Fragment key={i}>{s}</Fragment>;
});

export default function Md({ text }) {
  const out = [];
  text.split(/```\n?/).forEach((part, i) => {
    if (i % 2) { out.push(<pre className="snippet" key={i}><code>{part.replace(/\n$/, '')}</code></pre>); return; }
    let list = null;
    let para = [];
    const flush = () => {
      if (para.length) out.push(<p key={`${i}-${out.length}`}>{inline(para.join(' '))}</p>);
      if (list) { const Tag = list.tag; out.push(<Tag key={`${i}-${out.length}`}>{list.items.map((x, n) => <li key={n}>{inline(x)}</li>)}</Tag>); }
      para = [];
      list = null;
    };
    for (const line of part.split('\n')) {
      const item = line.match(/^(-|\d+\.)\s+(.*)/);
      if (item) {
        const tag = item[1] === '-' ? 'ul' : 'ol';
        if (para.length || (list && list.tag !== tag)) flush();
        list ||= { tag, items: [] };
        list.items.push(item[2]);
      } else if (!line.trim()) flush();
      else { if (list) flush(); para.push(line.trim()); }
    }
    flush();
  });
  return <div className="md">{out}</div>;
}
