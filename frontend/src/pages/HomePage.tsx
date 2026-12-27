import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { BookOpen, Braces, Check, Code2, Copy, Table2, WandSparkles } from 'lucide-react';
import { clearRecent, getRecent, sendPaste, suggestTool, type PasteTool } from '@/lib/handoff';

const TOOLS: { path: PasteTool; title: string; does: string; icon: typeof Braces }[] = [
  { path: '/beautify', title: 'Beautify', does: 'Tidy up notes, emails and paragraphs', icon: WandSparkles },
  { path: '/format', title: 'Format', does: 'Line up JSON, YAML, XML, TOML or .env', icon: Braces },
  { path: '/tabulate', title: 'Tabulate', does: 'Turn CSV into a table you can sort', icon: Table2 },
  { path: '/code-beautifier', title: 'Code Beautifier', does: 'Clean up code without changing what it does', icon: Code2 },
];

export function HomePage() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [recent, setRecent] = useState(getRecent);
  const [copied, setCopied] = useState('');
  const suggested = text.trim() ? suggestTool(text) : null;

  const open = (path: PasteTool) => {
    if (text.trim()) sendPaste(text);
    navigate(path);
  };
  const copy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  };

  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 max-w-3xl mx-auto">
      <h1 className="pl-12 lg:pl-0 text-2xl sm:text-3xl font-bold tracking-tight text-surface-900 dark:text-surface-100">Make It Pretty</h1>
      <label htmlFor="paste" className="block mt-2 mb-3 text-base text-surface-600 dark:text-surface-300">
        Paste something messy, then choose what to do with it.
      </label>
      <textarea
        id="paste"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Notes, an email, JSON, a CSV, code"
        spellCheck={false}
        className="w-full h-44 sm:h-56 px-4 py-3 text-base text-surface-900 dark:text-surface-100 bg-white dark:bg-surface-900 rounded-lg border border-surface-300 dark:border-surface-700 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
      />

      <div className="mt-4 divide-y divide-surface-200 dark:divide-surface-800 border-y border-surface-200 dark:border-surface-800">
        {TOOLS.map(({ path, title, does, icon: Icon }) => (
          <button
            key={path}
            type="button"
            onClick={() => open(path)}
            className={`w-full min-h-[60px] flex items-center gap-4 px-3 py-3 text-left transition-colors ${
              suggested === path ? 'bg-primary-50 dark:bg-primary-500/15' : 'hover:bg-surface-100 dark:hover:bg-surface-900'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold text-surface-900 dark:text-surface-100">{title}</span>
              <span className="block text-sm text-surface-600 dark:text-surface-300">{does}</span>
            </span>
            {suggested === path && (
              <span className="text-sm font-medium text-primary-700 dark:text-primary-300">Best fit</span>
            )}
          </button>
        ))}
        <NavLink to="/reader" className="min-h-[60px] flex items-center gap-4 px-3 py-3 hover:bg-surface-100 dark:hover:bg-surface-900 transition-colors">
          <BookOpen className="w-5 h-5 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-surface-900 dark:text-surface-100">Reader</span>
            <span className="block text-sm text-surface-600 dark:text-surface-300">Read a web page or document without the clutter</span>
          </span>
        </NavLink>
      </div>

      {recent.length > 0 && (
        <section className="mt-8" aria-labelledby="recent-title">
          <div className="flex items-center justify-between">
            <h2 id="recent-title" className="font-semibold text-surface-900 dark:text-surface-100">Your last results</h2>
            <button
              type="button"
              onClick={() => {
                clearRecent();
                setRecent([]);
              }}
              className="min-h-[44px] px-2 text-sm text-surface-600 dark:text-surface-300 underline"
            >
              Clear
            </button>
          </div>
          <ul className="space-y-2">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-lg border border-surface-200 dark:border-surface-800 pl-3">
                <span className="flex-1 min-w-0 py-2">
                  <span className="block truncate text-sm text-surface-900 dark:text-surface-100">{r.text.trim().slice(0, 120)}</span>
                  <span className="block text-sm text-surface-600 dark:text-surface-400">
                    {r.tool}, {new Date(r.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => copy(r.id, r.text)}
                  aria-label={copied === r.id ? 'Copied' : 'Copy this result'}
                  className="w-12 h-12 shrink-0 grid place-items-center text-primary-600 dark:text-primary-400"
                >
                  {copied === r.id ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-10 text-sm text-surface-600 dark:text-surface-400 space-y-1">
        <p>
          Your text goes to this site&rsquo;s server to be converted and isn&rsquo;t kept there. Your last five results are saved only in this browser.
        </p>
        <p>Customized by Nikki. Based on Make It Pretty by TheCodeGalaxy, open source (MIT).</p>
      </footer>
    </div>
  );
}
