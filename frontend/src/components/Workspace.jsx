import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { api } from '../services/api';
import { VerdictBadge } from './ui';

const LANGS = {
  C: {
    monaco: 'c',
    rule: 'gcc -std=c11 -O2 main.c -lm',
    hint: 'Write int main(void); read with scanf, print with printf.',
    tpl: '#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n',
  },
  'C++': {
    monaco: 'cpp',
    rule: 'g++ -std=c++17 -O2 main.cpp',
    hint: 'Include <bits/stdc++.h>, write int main(); use cin / cout.',
    tpl: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    return 0;\n}\n',
  },
  Python: {
    monaco: 'python',
    rule: 'python3 main.py',
    hint: 'Indent with 4 spaces; read with input() / sys.stdin; print the answer.',
    tpl: 'import sys\n\ndata = sys.stdin.read().split()\n\n',
  },
  Java: {
    monaco: 'java',
    rule: 'javac Main.java && java Main',
    hint: 'The public class must be named Main; read with Scanner.',
    tpl: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}\n',
  },
  JavaScript: {
    monaco: 'javascript',
    rule: 'node main.js',
    hint: 'Read stdin with require("fs").readFileSync(0, "utf8"); print with console.log.',
    tpl: 'const input = require("fs").readFileSync(0, "utf8").trim().split("\\n");\n\n',
  },
};

export default function Workspace({ problem, contestId, locked = false, onSubmitted }) {
  const [lang, setLang] = useState('C++');
  const [code, setCode] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState('');
  const key = `codlance:${problem._id}:${lang}`;

  useEffect(() => {
    const l = window.localStorage.getItem('codlance_lang');
    if (l && LANGS[l]) setLang(l);
  }, []);

  useEffect(() => {
    setCode(window.localStorage.getItem(key) ?? LANGS[lang].tpl);
    setRes(null);
  }, [key, lang]);

  const pick = (l) => {
    setLang(l);
    window.localStorage.setItem('codlance_lang', l);
  };

  const edit = (v) => {
    setCode(v || '');
    window.localStorage.setItem(key, v || '');
  };

  const go = async (kind) => {
    setBusy(kind);
    setRes(null);
    try {
      const d = await api(kind === 'run' ? '/submissions/run' : '/submissions', {
        method: 'POST',
        body: { problemId: problem._id, contestId, language: lang, code },
      });
      setRes({ ...d.result, points: d.points });
      if (kind === 'submit' && onSubmitted) onSubmitted(d);
    } catch (e) {
      setRes({ error: e.message });
    } finally {
      setBusy('');
    }
  };

  const theme = (m) =>
    m.editor.defineTheme('codlance', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: { 'editor.background': '#0B1226' },
    });

  const L = LANGS[lang];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
        <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Language</span>
        {Object.keys(LANGS).map((l) => (
          <button
            key={l}
            onClick={() => pick(l)}
            className={`rounded-lg border px-3 py-1 text-sm font-semibold ${
              l === lang
                ? 'border-green-500 bg-gradient-to-r from-yellow-300 to-green-400 text-slate-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="bg-navy px-4 py-2 text-xs text-slate-300">
        <code className="font-semibold text-yellow-300">{L.rule}</code> · {L.hint}
      </div>
      <Editor
        height="380px"
        language={L.monaco}
        value={code}
        onChange={edit}
        beforeMount={theme}
        theme="codlance"
        loading={<div className="p-4 text-sm text-slate-400">Loading editor…</div>}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          tabSize: 4,
          readOnly: locked,
        }}
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-700">
        <button className="btn-ghost" disabled={!!busy || locked} onClick={() => go('run')}>
          {busy === 'run' ? 'Running…' : '▶ Run sample'}
        </button>
        <button className="btn-grad" disabled={!!busy || locked} onClick={() => go('submit')}>
          {busy === 'submit' ? 'Judging…' : 'Submit solution'}
        </button>
        <button className="btn-ghost ml-auto" disabled={locked} onClick={() => edit(L.tpl)}>
          Reset
        </button>
      </div>
      <div className="border-t border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-900">
        {!res && (
          <span className="text-slate-500 dark:text-slate-400">
            {locked ? 'Submissions are closed.' : 'Results appear here after you run or submit.'}
          </span>
        )}
        {res?.error && <span className="text-red-600">{res.error}</span>}
        {res?.verdict && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <VerdictBadge v={res.verdict} />
              <span className="text-slate-600 dark:text-slate-300">
                {res.passed}/{res.total} tests · {res.timeMs} ms · {res.memoryKb} KB
              </span>
              {res.points > 0 && <span className="font-semibold text-green-700 dark:text-green-400">+{res.points} points</span>}
            </div>
            {res.failedTest && <div className="text-slate-600 dark:text-slate-300">Failed on test {res.failedTest}</div>}
            {res.message && (
              <pre className="overflow-auto rounded-lg bg-white p-3 text-xs text-red-700 dark:bg-slate-800 dark:text-red-400">
                {res.message}
              </pre>
            )}
            {res.expected !== undefined && (
              <pre className="overflow-auto rounded-lg bg-white p-3 text-xs dark:bg-slate-800 dark:text-slate-200">
                Input:{'\n'}{res.input}{'\n\n'}Expected:{'\n'}{res.expected}{'\n\n'}Got:{'\n'}{res.got}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
