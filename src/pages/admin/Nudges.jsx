import { useEffect, useMemo, useState } from 'react';
import { BellRing, Check, Copy, MessageCircle, Undo2 } from 'lucide-react';
import { useAdminData } from './AdminContext';
import { formatWhen } from '../../lib/format';
import s from './admin.module.css';

const TEMPLATE_KEY = 'alc.nudgeTemplate';
const NUDGED_KEY = 'alc.nudged';
const DEFAULT_TEMPLATE =
  'Hi {name}! Your {letter} has been waiting for you since {since}. Open it here: {link}\nYour personal code is {code}. I think you\u2019ll like it.';
const LABELS = { christmas: 'Christmas letter', end_of_year: 'end-of-year letter' };
const DAY = 86400000;
const WAITS = [
  [0, 'The same day'],
  [1, '1 day'],
  [2, '2 days'],
  [3, '3 days'],
  [5, '5 days'],
  [7, 'A week'],
];

function readText(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '') ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: nothing to do */
  }
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match));
}

function daysAgo(iso) {
  const d = Math.floor((Date.now() - Date.parse(iso)) / DAY);
  if (d <= 0) return 'today';
  return d === 1 ? '1 day ago' : `${d} days ago`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export default function Nudges() {
  const { recipients } = useAdminData();
  const [days, setDays] = useState(2);
  const [hideNudged, setHideNudged] = useState(false);
  const [template, setTemplate] = useState(() => readText(TEMPLATE_KEY, DEFAULT_TEMPLATE));
  const [nudged, setNudged] = useState(() => readJson(NUDGED_KEY, {}));
  const [copied, setCopied] = useState('');

  useEffect(() => write(TEMPLATE_KEY, template), [template]);
  useEffect(() => write(NUDGED_KEY, JSON.stringify(nudged)), [nudged]);

  const { rows, unlockedCount } = useMemo(() => {
    const now = Date.now();
    const cutoff = now - days * DAY;
    const all = recipients.flatMap((r) =>
      ['christmas', 'end_of_year'].map((type) => ({ r, type, l: r[type] })),
    );
    const unlocked = all.filter(({ l }) => l && l.has_content && Date.parse(l.release_at) <= now);
    const waiting = unlocked
      .filter(({ l }) => !l.first_opened_at && Date.parse(l.release_at) <= cutoff)
      .sort((a, b) => Date.parse(a.l.release_at) - Date.parse(b.l.release_at));
    return { rows: waiting, unlockedCount: unlocked.length };
  }, [recipients, days]);

  const visible = hideNudged ? rows.filter(({ r, type }) => !nudged[`${r.id}:${type}`]) : rows;

  const messageFor = ({ r, type, l }) =>
    fill(template, {
      name: r.name.trim().split(/\s+/)[0],
      letter: LABELS[type],
      since: new Date(l.release_at).toLocaleDateString('en-GB', {
        timeZone: r.timezone,
        day: 'numeric',
        month: 'long',
      }),
      link: `${window.location.origin}/access`,
      code: r.code,
    });

  async function onCopy(key, text) {
    const ok = await copyText(text);
    setCopied(ok ? key : '');
    if (ok) window.setTimeout(() => setCopied(''), 1800);
  }

  function toggleNudged(key) {
    setNudged((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = new Date().toISOString();
      return next;
    });
  }

  let emptyText = '';
  if (visible.length === 0) {
    if (unlockedCount === 0) {
      emptyText = 'No letters have unlocked yet. This list starts filling up after December 25 and December 31.';
    } else if (rows.length > 0) {
      emptyText = 'You have nudged everyone on this list.';
    } else {
      emptyText = 'Nobody is waiting. Everyone with an unlocked letter has opened it, or hasn\u2019t waited long enough yet.';
    }
  }

  return (
    <>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Nudge list</h1>
          <p className={s.pageSub}>People whose letters have unlocked but who haven&rsquo;t opened them yet.</p>
        </div>
      </header>

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.field}>
            <label className={s.label} htmlFor="n-days">Unlocked at least</label>
            <select id="n-days" className={s.select} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {WAITS.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <label className={s.check}>
            <input type="checkbox" checked={hideNudged} onChange={(e) => setHideNudged(e.target.checked)} />
            Hide people I&rsquo;ve already nudged
          </label>
        </div>

        <div className={s.field}>
          <label className={s.label} htmlFor="n-template">Message template</label>
          <textarea id="n-template" className={s.textarea} rows={4} value={template}
            onChange={(e) => setTemplate(e.target.value)} />
          <span className={s.muted}>
            Placeholders: {'{name}'} {'{letter}'} {'{since}'} {'{link}'} {'{code}'}. Saved in this browser.{' '}
            <button type="button" className={s.textBtn} onClick={() => setTemplate(DEFAULT_TEMPLATE)}>
              Reset to default
            </button>
          </span>
          <span className={s.muted}>
            The {'{link}'} uses the address you are on right now, so open this page on your live site before copying.
          </span>
        </div>
      </section>

      {visible.length === 0 ? (
        <section className={s.card}>
          <p className={s.muted}><BellRing size={15} /> {emptyText}</p>
        </section>
      ) : (
        <ul className={s.nudgeList}>
          {visible.map((row) => {
            const { r, type, l } = row;
            const key = `${r.id}:${type}`;
            const done = Boolean(nudged[key]);
            const msg = messageFor(row);
            return (
              <li key={key} className={`${s.nudgeRow} ${done ? s.nudgeDone : ''}`}>
                <div className={s.nudgeHead}>
                  <div className={s.cellStack}>
                    <span className={s.nameCell}>{r.name}</span>
                    <span className={s.muted}>
                      {LABELS[type]} &middot; unlocked {formatWhen(l.release_at, r.timezone)} ({r.timezone}) &middot; {daysAgo(l.release_at)}
                    </span>
                  </div>
                  <span className={`${s.chip} ${done ? s.chip_nudged : s.chip_waiting}`}>
                    {done ? `Nudged ${daysAgo(nudged[key])}` : 'Not opened'}
                  </span>
                </div>

                <p className={s.msgPreview}>{msg}</p>

                <div className={s.btnRow}>
                  <button className={`${s.btn} ${s.btnPrimary}`} onClick={() => onCopy(key, msg)}>
                    {copied === key ? <Check size={16} /> : <Copy size={16} />}
                    {copied === key ? 'Copied' : 'Copy message'}
                  </button>
                  <a className={`${s.btn} ${s.btnGhost}`} target="_blank" rel="noreferrer"
                    href={`https://wa.me/?text=${encodeURIComponent(msg)}`}>
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                  <button className={`${s.btn} ${s.btnGhost}`} onClick={() => toggleNudged(key)}>
                    {done ? <Undo2 size={16} /> : <Check size={16} />}
                    {done ? 'Undo' : 'Mark as nudged'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}