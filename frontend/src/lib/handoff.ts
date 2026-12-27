// Hands text from the home page to the tool that was picked, and keeps the last few
// results in this browser so they can be copied again later.
const PASTE_KEY = 'mip:paste';
const RECENT_KEY = 'mip:recent';
const MAX_RECENT = 5;
const MAX_CHARS = 50_000;

export interface RecentResult {
  id: string;
  tool: string;
  text: string;
  at: number;
}

export function sendPaste(text: string) {
  try {
    sessionStorage.setItem(PASTE_KEY, text);
  } catch {
    /* storage is off: the tool opens empty */
  }
}

/** Read once, so a refresh or a second visit starts clean. */
export function takePaste(): string {
  try {
    const text = sessionStorage.getItem(PASTE_KEY) ?? '';
    // Cleared after the first render: React's strict mode calls initialisers twice.
    if (text) setTimeout(() => sessionStorage.removeItem(PASTE_KEY), 0);
    return text;
  } catch {
    return '';
  }
}

export function getRecent(): RecentResult[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveRecent(tool: string, text: string | undefined) {
  if (!text?.trim() || text.length > MAX_CHARS) return;
  try {
    const rest = getRecent().filter((r) => r.text !== text);
    const next = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, tool, text, at: Date.now() }, ...rest].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage is full or off */
  }
}

export function clearRecent() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    /* nothing to clear */
  }
}

export type PasteTool = '/beautify' | '/format' | '/tabulate' | '/code-beautifier';

/** A light guess at which tool fits, used only to pick the highlighted button. */
export function suggestTool(text: string): PasteTool {
  const t = text.trim();
  if (/^[[{]/.test(t)) {
    try {
      JSON.parse(t);
      return '/format';
    } catch {
      /* not JSON */
    }
  }
  if (/^<\?xml|^---\s*\n/.test(t)) return '/format';
  const lines = t.split('\n').filter(Boolean);
  for (const sep of ['\t', ',']) {
    const counts = lines.slice(0, 6).map((l) => l.split(sep).length);
    if (lines.length > 1 && counts[0] > 2 && counts.every((c) => c === counts[0])) return '/tabulate';
  }
  if (/(^|\n)\s*(function |const |let |import |def |class |public |#include|package )/.test(t) && /[;{}:()]/.test(t)) {
    return '/code-beautifier';
  }
  return '/beautify';
}
