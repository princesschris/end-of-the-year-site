import { useMemo, useState } from 'react';
import { CheckCheck, Loader2, Undo2, Check } from 'lucide-react';
import { useAdminData } from './AdminContext';
import { formatWhen } from '../../lib/format';
import s from './admin.module.css';

const EMOJI = { heart: '❤️', hug: '🤗', laugh: '😂', tears: '🥺' };
const REACTION_LABEL = { heart: 'Love it', hug: 'Hug', laugh: 'Haha', tears: 'Moved' };
const LETTER = { christmas: 'Christmas letter', end_of_year: 'End-of-year letter' };

export default function Replies() {
  const { recipients, replies, repliesStatus, refreshReplies, markSeen } = useAdminData();
  const [tab, setTab] = useState('new'); // new | all
  const [kind, setKind] = useState('all'); // all | christmas | end_of_year
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  // Find which recipient and letter type each reply belongs to.
  const byLetter = useMemo(() => {
    const map = new Map();
    recipients.forEach((r) => {
      if (r.christmas) map.set(r.christmas.id, { r, type: 'christmas' });
      if (r.end_of_year) map.set(r.end_of_year.id, { r, type: 'end_of_year' });
    });
    return map;
  }, [recipients]);

  const items = useMemo(
    () =>
      replies
        .map((rep) => ({ rep, ...byLetter.get(rep.letter_id) }))
        .filter((x) => x.r),
    [replies, byLetter],
  );

  const counts = useMemo(() => {
    const c = { heart: 0, hug: 0, laugh: 0, tears: 0 };
    items.forEach(({ rep }) => {
      if (rep.reaction in c) c[rep.reaction] += 1;
    });
    return c;
  }, [items]);

  const unread = items.filter(({ rep }) => !rep.seen_at);
  const shown = items.filter(
    ({ rep, type }) => (tab === 'all' || !rep.seen_at) && (kind === 'all' || type === kind),
  );

  async function toggle(rep) {
    setBusy(rep.id);
    setError('');
    try {
      await markSeen([rep.id], !rep.seen_at);
    } catch {
      setError('Couldn\u2019t update that reply. Check your connection and try again.');
    } finally {
      setBusy('');
    }
  }

  async function markAll() {
    setBusy('all');
    setError('');
    try {
      await markSeen(unread.map(({ rep }) => rep.id), true);
    } catch {
      setError('Couldn\u2019t mark them all as read. Try again.');
    } finally {
      setBusy('');
    }
  }

  let emptyText = '';
  if (shown.length === 0) {
    if (items.length === 0) {
      emptyText = 'No replies yet. They appear here after someone reacts to a letter or writes back.';
    } else if (tab === 'new') {
      emptyText = 'You\u2019re all caught up. There are no new replies.';
    } else {
      emptyText = 'No replies match this filter.';
    }
  }

  return (
    <>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Replies</h1>
          <p className={s.pageSub}>
            What people said back after reading their letters.
            {unread.length > 0 ? ` ${unread.length} new.` : ''}
          </p>
        </div>
      </header>

      {repliesStatus === 'loading' && (
        <p className={s.stateMsg}><Loader2 size={16} className={s.spin} /> Loading replies…</p>
      )}

      {repliesStatus === 'error' && (
        <div className={s.card}>
          <h2 className={s.cardTitle}>Couldn&rsquo;t load replies</h2>
          <p className={s.muted}>
            Check that the replies table and its policies were created in Supabase, then try again.
          </p>
          <button className={`${s.btn} ${s.btnGhost}`} onClick={refreshReplies}>Try again</button>
        </div>
      )}

      {repliesStatus === 'ready' && (
        <>
          <section className={s.replyStats} aria-label="Reaction totals">
            {Object.keys(EMOJI).map((key) => (
              <div key={key} className={s.replyStat}>
                <span className={s.replyStatEmoji} aria-hidden="true">{EMOJI[key]}</span>
                <span className={s.replyStatNum}>{counts[key]}</span>
                <span className={s.muted}>{REACTION_LABEL[key]}</span>
              </div>
            ))}
          </section>

          <div className={s.toolbar}>
            <div className={s.tabs} role="tablist" aria-label="Which replies to show">
              <button role="tab" aria-selected={tab === 'new'}
                className={`${s.tab} ${tab === 'new' ? s.tabActive : ''}`} onClick={() => setTab('new')}>
                New ({unread.length})
              </button>
              <button role="tab" aria-selected={tab === 'all'}
                className={`${s.tab} ${tab === 'all' ? s.tabActive : ''}`} onClick={() => setTab('all')}>
                All ({items.length})
              </button>
            </div>

            <select className={s.select} value={kind} onChange={(e) => setKind(e.target.value)}
              aria-label="Filter by letter">
              <option value="all">All letters</option>
              <option value="christmas">Christmas letters</option>
              <option value="end_of_year">End-of-year letters</option>
            </select>

            <button className={`${s.btn} ${s.btnGhost}`} onClick={markAll}
              disabled={unread.length === 0 || busy === 'all'}>
              {busy === 'all' ? <Loader2 size={16} className={s.spin} /> : <CheckCheck size={16} />}
              Mark all as read
            </button>
          </div>

          <p className={s.formError} role="alert">{error}</p>

          {shown.length === 0 ? (
            <section className={s.card}>
              <p className={s.muted}>{emptyText}</p>
            </section>
          ) : (
            <ul className={s.replyList}>
              {shown.map(({ rep, r, type }) => {
                const isNew = !rep.seen_at;
                const edited = Date.parse(rep.updated_at) - Date.parse(rep.created_at) > 5000;
                return (
                  <li key={rep.id} className={`${s.reply} ${isNew ? s.replyNew : ''}`}>
                    <div className={s.replyHead}>
                      <span className={s.replyEmoji} role="img"
                        aria-label={REACTION_LABEL[rep.reaction] ?? 'No reaction'}>
                        {EMOJI[rep.reaction] ?? '✉️'}
                      </span>
                      <div className={s.cellStack}>
                        <span className={s.nameCell}>{r.name}</span>
                        <span className={s.muted}>
                          {LETTER[type]} &middot; {formatWhen(rep.created_at, r.timezone)}
                          {edited ? ` \u00b7 edited ${formatWhen(rep.updated_at, r.timezone)}` : ''}
                        </span>
                      </div>
                      {isNew && <span className={`${s.chip} ${s.chip_waiting}`}>New</span>}
                    </div>

                    {rep.message ? (
                      <p className={s.replyText}>{rep.message}</p>
                    ) : (
                      <p className={s.muted}>Reaction only, no message.</p>
                    )}

                    <div className={s.btnRow}>
                      <button className={`${s.btn} ${s.btnGhost}`} onClick={() => toggle(rep)}
                        disabled={busy === rep.id}>
                        {busy === rep.id ? (
                          <Loader2 size={16} className={s.spin} />
                        ) : isNew ? (
                          <Check size={16} />
                        ) : (
                          <Undo2 size={16} />
                        )}
                        {isNew ? 'Mark as read' : 'Mark as unread'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}