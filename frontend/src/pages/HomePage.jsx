import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { LinkedInIcon, GitHubIcon, AppleIcon, GoogleIcon } from '../components/Icons';

const FEATURES = [
  ['⏱', 'Timed contests', 'Server-controlled countdowns that survive refreshes and extra tabs.'],
  ['⚙', 'Real judging', 'C, C++, Python, Java and JavaScript on a sandboxed Judge0 judge.'],
  ['📈', 'Live rankings', 'Scores, solved counts and penalty time computed on the server.'],
  ['🌳', '58 problems', 'Easy to Expert: arrays, graphs, trees, DP, geometry and more.'],
];

const INSTRUCTIONS = [
  { icon: '📝', title: 'Register', desc: 'Create your free account with just a username, email, and password.' },
  { icon: '💻', title: 'Practice', desc: 'Browse 58+ problems across all difficulty levels. Write and test code in 5 languages.' },
  { icon: '🏆', title: 'Compete', desc: 'Join timed coding contests. Each participant gets their own countdown — no peeking!' },
  { icon: '📊', title: 'Rank up', desc: 'Earn points for accepted solutions and climb the global leaderboard.' },
  { icon: '✅', title: 'Real-time judging', desc: 'Your code is compiled and tested against hidden test cases on the server in seconds.' },
  { icon: '🔄', title: 'Track progress', desc: 'View your submissions, acceptance rate, day streaks and achievements on your dashboard.' },
];

const ABOUT_POINTS = [
  { icon: '🎯', title: 'Practice makes perfect', desc: '58+ problems spanning Easy to Expert across arrays, trees, graphs, DP, geometry and more.' },
  { icon: '🌐', title: '5 languages supported', desc: 'Write solutions in C, C++, Python, Java or JavaScript — all compiled and run on the server.' },
  { icon: '🛡️', title: 'Fair & secure', desc: 'Server-controlled timers, sandboxed judging, hidden test cases, and no client-side cheating.' },
  { icon: '🏅', title: 'Compete globally', desc: 'Public and private contests, live leaderboards, scores, and penalty time — all computed server-side.' },
];

const PLAYGROUND_LANGS = {
  Python: { monaco: 'python', tpl: '# Try your code here!\n\ndef hello():\n    print("Hello, Codlance!")\n\nhello()\n' },
  'C++': { monaco: 'cpp', tpl: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Codlance!" << endl;\n    return 0;\n}\n' },
  C: { monaco: 'c', tpl: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, Codlance!\\n");\n    return 0;\n}\n' },
  Java: { monaco: 'java', tpl: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Codlance!");\n    }\n}\n' },
  JavaScript: { monaco: 'javascript', tpl: '// Try your code here!\n\nfunction hello() {\n    console.log("Hello, Codlance!");\n}\n\nhello();\n' },
};

function Playground() {
  const [lang, setLang] = useState('Python');
  const [code, setCode] = useState(PLAYGROUND_LANGS.Python.tpl);
  const [output, setOutput] = useState('');

  const pickLang = (l) => { setLang(l); setCode(PLAYGROUND_LANGS[l].tpl); setOutput(''); };

  const runLocal = () => {
    if (lang === 'Python' || lang === 'JavaScript') {
      try {
        const logs = [];
        const fakeConsole = { log: (...a) => logs.push(a.map(String).join(' ')), error: (...a) => logs.push('Error: ' + a.map(String).join(' ')) };
        if (lang === 'JavaScript') {
          const fn = new Function('console', code);
          fn(fakeConsole);
        } else {
          const prints = [];
          const lines = code.split('\n');
          lines.forEach(line => {
            const m = line.match(/^\s*print\s*\((.+)\)\s*$/);
            if (m) {
              const val = m[1].trim();
              if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                prints.push(val.slice(1, -1));
              } else {
                prints.push(val);
              }
            }
          });
          if (prints.length) logs.push(...prints.map(String));
          else logs.push('(Python execution is simulated — sign in to run on the real judge)');
        }
        setOutput(logs.join('\n') || '(no output)');
      } catch (e) { setOutput('Error: ' + e.message); }
    } else {
      setOutput(`${lang} requires server-side compilation.\nSign in to run your code on the real Judge0 judge!`);
    }
  };

  return (
    <section className="bg-slate-50 py-16 dark:bg-black">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="mb-2 text-center text-3xl font-extrabold text-slate-900 dark:text-white">Try it now — no sign-up needed</h2>
        <p className="mx-auto mb-8 max-w-xl text-center text-slate-600 dark:text-slate-300">Write and run code right here. Sign in later for full judging and contest access.</p>
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-black">
          <div className="flex flex-wrap items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2.5 dark:border-slate-800 dark:bg-black">
            <div className="flex gap-1.5">
              {Object.keys(PLAYGROUND_LANGS).map((l) => (
                <button
                  key={l}
                  onClick={() => pickLang(l)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    lang === l
                      ? 'bg-black text-white shadow dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button onClick={runLocal} className="btn-grad text-xs py-1.5 px-4">▶ Run</button>
          </div>
          <div className="grid md:grid-cols-2">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={12}
              className="w-full resize-none bg-navy p-4 font-mono text-sm text-yellow-300 focus:outline-none"
              spellCheck="false"
            />
            <div className="border-t border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-black dark:text-white md:border-l md:border-t-0">
              <div className="mb-2 font-bold uppercase tracking-wider text-slate-400">Output</div>
              <pre className="whitespace-pre-wrap">{output || '(click Run to see output)'}</pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-black dark:text-white transition-colors duration-200">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-black/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo size={150} dark={dark} />
          <div className="flex items-center gap-3">
            {/* Color Toggle Button */}
            <button
              onClick={toggle}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-black text-white text-lg transition hover:bg-slate-900 shadow-sm"
              aria-label="Toggle dark/light mode"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-grad">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-yellow-100/60 via-lime-50/40 to-white py-20 dark:from-black dark:via-black dark:to-black sm:py-28">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3.5 py-1 text-xs font-semibold text-green-700 dark:border-slate-800 dark:bg-black dark:text-white">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> Free competitive programming platform
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-slate-900 dark:text-white">
            Code. Compete. <span className="grad-text">Conquer.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-200">
            Master algorithms with 58+ curated challenges, timed contests with fair countdowns, and instant multi-language judging.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register" className="btn-grad px-6 py-3 text-base">Start practicing free →</Link>
            <Link to="/contests" className="btn-ghost px-6 py-3 text-base">View live contests</Link>
          </div>
        </div>
      </section>

      {/* Features: Timed contests, Real judging, Live rankings, 58 problems */}
      <section className="py-16 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-black">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(([icon, title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-800 bg-black p-6 shadow-xl text-white transition-all duration-200 hover:border-slate-700 hover:shadow-2xl"
              >
                <div className="mb-3 text-3xl">{icon}</div>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How Codlance works */}
      <section className="bg-slate-50 py-16 dark:bg-black border-t border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-2 text-center text-3xl font-extrabold text-slate-900 dark:text-white">How Codlance works</h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-slate-600 dark:text-slate-300">Get started in minutes. Here's everything you need to know.</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {INSTRUCTIONS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-black p-6 shadow-xl text-white transition-all duration-200 hover:border-slate-700 hover:shadow-2xl"
              >
                <div className="mb-3 text-3xl">{item.icon}</div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Playground />

      {/* About Codlance */}
      <section className="bg-white py-16 dark:bg-black border-t border-slate-100 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-2 text-center text-3xl font-extrabold text-slate-900 dark:text-white">About Codlance</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-slate-600 dark:text-slate-300">
            Codlance is a free, open competitive programming platform built for developers who love algorithmic challenges. Whether you're a beginner learning data structures or a seasoned coder preparing for interviews — we've got you covered.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_POINTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-black p-6 shadow-xl text-white text-center transition-all duration-200 hover:border-slate-700 hover:shadow-2xl"
              >
                <div className="mb-2 text-3xl">{item.icon}</div>
                <h3 className="font-bold text-white text-base">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
