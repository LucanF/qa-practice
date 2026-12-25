import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { Decoration, EditorView, hoverTooltip, keymap } from '@codemirror/view';
import { Compartment, EditorState, Prec, StateEffect, StateField } from '@codemirror/state';
import { HighlightStyle, LanguageSupport, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { indentWithTab } from '@codemirror/commands';
import { setDiagnostics } from '@codemirror/lint';
import { tags as t } from '@lezer/highlight';
import { java, javaLanguage } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { JAVA_WORDS } from '../code/words.js';

// 'java-short' is a file that starts with void main(), without a class around it.
const LANG = { java: () => java(), 'java-short': () => new LanguageSupport(javaLanguage.configure({ top: 'ClassContent' })), ts: () => javascript({ typescript: true }), sql: () => sql() };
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

// The line that "Step by step" is looking at.
const setMark = StateEffect.define();
const marked = StateField.define({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) if (e.is(setMark)) return e.value ? Decoration.set([Decoration.line({ class: e.value.bad ? 'cm-now bad' : 'cm-now' }).range(e.value.from)]) : Decoration.none;
    return tr.docChanged ? Decoration.none : deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/** A short explanation when the pointer rests on a Java word. */
const wordTips = hoverTooltip((view, pos) => {
  const at = view.state.wordAt(pos);
  const entry = at && Object.hasOwn(JAVA_WORDS, view.state.sliceDoc(at.from, at.to)) && JAVA_WORDS[view.state.sliceDoc(at.from, at.to)];
  if (!entry) return null;
  return { pos: at.from, end: at.to, above: true, create() {
    const dom = document.createElement('div');
    dom.className = 'word-tip in-editor';
    const [name, say, code] = entry;
    for (const [tag, text] of [['b', name], ['p', say.replaceAll('`', '')], ['pre', code]]) if (text) dom.appendChild(Object.assign(document.createElement(tag), { textContent: text }));
    return { dom };
  } };
}, { hoverTime: 350 });

/** value is only read when the editor starts or when `version` changes, so typing never fights React. */
export default function Editor({ lang, value, version, onChange, onRun, error, label, mark, readOnly = false, tips = false, api }) {
  const host = useRef(null);
  const view = useRef(null);
  const live = useRef({});
  live.current = { onChange, onRun };
  const locked = useRef(new Compartment());
  useEffect(() => {
    const wrap = new Compartment();
    view.current = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { live.current.onRun?.(); return true; } }])),
          basicSetup, keymap.of([indentWithTab]), LANG[lang](), indentUnit.of(lang.startsWith('java') ? '    ' : '  '), theme, syntaxHighlighting(colors),
          marked, tips ? wordTips : [], locked.current.of(EditorState.readOnly.of(readOnly)),
          wrap.of(window.innerWidth < 700 ? EditorView.lineWrapping : []),
          EditorView.contentAttributes.of({ 'aria-label': label || 'Code editor', spellcheck: 'false' }),
          EditorView.updateListener.of((u) => { if (u.docChanged) live.current.onChange(u.state.doc.toString()); }),
        ],
      }),
    });
    // For buttons that type for the learner, which helps most on a phone.
    if (api) api.current = { insert(text) {
      const v = view.current;
      const { from, to } = v.state.selection.main;
      v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length }, scrollIntoView: true });
      v.focus();
    } };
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
  useEffect(() => { view.current?.dispatch({ effects: locked.current.reconfigure(EditorState.readOnly.of(readOnly)) }); }, [readOnly, version]);
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const line = mark?.line && mark.line <= v.state.doc.lines ? v.state.doc.line(mark.line) : null;
    v.dispatch({ effects: setMark.of(line ? { from: line.from, bad: mark.bad } : null) });
    if (!line) return;
    // Scrolls only the editor. CodeMirror's own scrollIntoView also moves the page, and on a phone that pushes the picture away.
    const { top, bottom } = v.lineBlockAt(line.from);
    const box = v.scrollDOM;
    if (top < box.scrollTop + 30) box.scrollTop = top - 30;
    else if (bottom + 50 > box.scrollTop + box.clientHeight) box.scrollTop = bottom + 50 - box.clientHeight;
  }, [mark, version]);
  return <div className="editor" ref={host} />;
}
