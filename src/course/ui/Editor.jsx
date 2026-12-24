import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { indentWithTab } from '@codemirror/commands';
import { setDiagnostics } from '@codemirror/lint';
import { tags as t } from '@lezer/highlight';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';

const LANG = { java: () => java(), ts: () => javascript({ typescript: true }), sql: () => sql() };
const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--code-ink)', height: '100%' },
  '.cm-content': { fontFamily: 'var(--mono)', fontSize: '14px', lineHeight: '1.6', caretColor: 'var(--marker)', padding: '10px 0' },
  '.cm-gutters': { backgroundColor: 'transparent', color: '#8b8fae', border: 0 },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'rgba(255,255,255,.06)' },
  '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--marker)', borderLeftWidth: '2px' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: '#4a4d78' },
  '.cm-matchingBracket': { backgroundColor: '#4a4d78 !important', color: 'inherit !important' },
  '.cm-tooltip': { backgroundColor: '#23243a', color: '#e9ebe1', border: '1px solid #8b8fae' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: '#4a4d78', color: '#fff' },
}, { dark: true });
const colors = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.operatorKeyword], color: '#c4a7ff' }, { tag: [t.string, t.special(t.string)], color: '#9be3a8' }, { tag: [t.number, t.bool, t.null], color: '#ffb67a' },
  { tag: t.comment, color: '#9a9ebb', fontStyle: 'italic' }, { tag: [t.typeName, t.className], color: '#7fd6e8' }, { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#ffd84a' }, { tag: [t.annotation, t.meta], color: '#ff9fb0' },
]);

/** value is only read when the editor starts or when `version` changes, so typing never fights React. */
export default function Editor({ lang, value, version, onChange, onRun, error, label }) {
  const host = useRef(null);
  const view = useRef(null);
  const live = useRef({});
  live.current = { onChange, onRun };
  useEffect(() => {
    const wrap = new Compartment();
    view.current = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { live.current.onRun?.(); return true; } }])),
          basicSetup, keymap.of([indentWithTab]), LANG[lang](), indentUnit.of(lang === 'java' ? '    ' : '  '), theme, syntaxHighlighting(colors),
          wrap.of(window.innerWidth < 700 ? EditorView.lineWrapping : []),
          EditorView.contentAttributes.of({ 'aria-label': label || 'Code editor', spellcheck: 'false' }),
          EditorView.updateListener.of((u) => { if (u.docChanged) live.current.onChange(u.state.doc.toString()); }),
        ],
      }),
    });
    return () => view.current.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, version]);
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const line = error?.line && error.line <= v.state.doc.lines ? v.state.doc.line(error.line) : null;
    v.dispatch(setDiagnostics(v.state, line ? [{ from: line.from, to: line.to, severity: 'error', message: error.text }] : []));
    if (line) v.dispatch({ effects: EditorView.scrollIntoView(line.from, { y: 'center' }) });
  }, [error]);
  return <div className="editor" ref={host} />;
}
