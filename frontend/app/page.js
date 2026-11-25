"use client";
import Link from 'next/link';
import { useState } from 'react';
import Logo from '@/components/Logo';
import Footer from '@/components/Footer';
import { LinkedInIcon, GitHubIcon, AppleIcon, GoogleIcon } from '@/components/Icons';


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
              try { prints.push(eval(m[1])); } catch { prints.push(m[1]); }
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
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="mb-2 text-center text-3xl font-extrabold">Try it now — no sign-up needed</h2>
        <p className="mx-auto mb-8 max-w-xl text-center text-slate-500">Write and run code right here. Sign in later for full judging and contest access.</p>
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
            <span className="text-xs font-bold uppercase text-slate-500">Language</span>
            {Object.keys(PLAYGROUND_LANGS).map((l) => (
              <button key={l} onClick={() => pickLang(l)}
                className={`rounded-lg border px-3 py-1 text-sm font-semibold transition ${l === lang ? 'border-green-500 bg-gradient-to-r from-yellow-300 to-green-400 text-slate-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{l}</button>
            ))}
          </div>
          <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} className="w-full h-[420px] bg-[#0B1226] text-slate-100 p-4 font-mono text-sm outline-none resize-none" placeholder="Yaha code likho..." />
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 px-4 py-3">
            <button onClick={runLocal} className="btn-grad">▶ Run code</button>
            <button onClick={() => { setCode(PLAYGROUND_LANGS[lang].tpl); setOutput(''); }} className="btn-ghost">Reset</button>
            <Link href="/register" className="btn-dark ml-auto">Sign up for full access →</Link>
          </div>
          {output && (
            <div className="border-t border-slate-200 bg-slate-900 p-4">
              <div className="mb-1 text-xs font-bold uppercase text-slate-400">Output</div>
              <pre className="whitespace-pre-wrap text-sm text-green-300">{output}</pre>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo size={150} />
        <div className="flex gap-2"><Link href="/login" className="btn-ghost">Sign in</Link><Link href="/register" className="btn-grad">Get started</Link></div>
      </header>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Write code. Win contests.<br /><span className="grad-text">Conquer the leaderboard.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-500">Codlance is a competitive programming platform: practise problems, join timed contests, and climb the live rankings.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/register" className="btn-grad px-6 py-3 text-base">Create free account</Link><Link href="/login" className="btn-dark px-6 py-3 text-base">Sign in</Link></div>
      </section>
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-8 text-center text-2xl font-extrabold text-slate-900">Why Codlance?</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(([i, t, d]) => (
              <div key={t} className="rounded-2xl border border-slate-800 bg-navy p-5 text-white shadow-md">
                <div className="text-2xl">{i}</div>
                <div className="mt-2 font-semibold">{t}</div>
                <p className="mt-1 text-sm text-slate-400">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-2 text-center text-3xl font-extrabold">How Codlance works</h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-slate-500">Get started in minutes. Here&apos;s everything you need to know.</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {INSTRUCTIONS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-3 text-3xl">{item.icon}</div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Playground />
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-2 text-center text-3xl font-extrabold">About Codlance</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-slate-500">Codlance is a free, open competitive programming platform built for developers who love algorithmic challenges. Whether you&apos;re a beginner learning data structures or a seasoned coder preparing for interviews — we&apos;ve got you covered.</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_POINTS.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                <div className="mb-2 text-3xl">{item.icon}</div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-2 text-center text-3xl font-extrabold">Get in touch</h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-slate-500">Have questions, feedback, or want to collaborate? Reach out to us.</p>
          <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 text-3xl">✉️</div>
              <h3 className="font-bold">Email us</h3>
              <a href="mailto:support@codlance.com" className="mt-2 inline-block text-green-700 font-semibold hover:underline">support@codlance.com</a>
              <p className="mt-1 text-sm text-slate-500">For general queries, support, and bug reports.</p>
              <a href="mailto:careers@codlance.com" className="mt-3 inline-block text-green-700 font-semibold hover:underline">careers@codlance.com</a>
              <p className="mt-1 text-sm text-slate-500">Interested in joining the team? Drop us a line.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 text-3xl">🌐</div>
              <h3 className="font-bold">Connect with us</h3>
              <p className="mt-2 text-sm text-slate-500">Follow us on social media for updates, contests, and tips.</p>
              <div className="mt-4 flex items-center gap-4">
                <a href="https://linkedin.com/company/codlance" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#0A66C2] hover:text-[#0A66C2]">
                  <LinkedInIcon className="h-5 w-5" /> LinkedIn
                </a>
                <a href="https://github.com/codlance" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900">
                  <GitHubIcon className="h-5 w-5" /> GitHub
                </a>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <a href="https://apps.apple.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900">
                  <AppleIcon className="h-5 w-5" /> Apple
                </a>
                <a href="https://google.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600">
                  <GoogleIcon className="h-5 w-5" /> Google
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

export default Home;
