import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Loader2, Lock, LockOpen, Save, X } from 'lucide-react';
import { useAdminData } from './AdminContext';
import { getLetter, saveLetterContent } from '../../lib/adminApi';
import { parseLetter, serializeLetter } from '../../lib/letterContent';
import { formatWhen } from '../../lib/format';
import s from './admin.module.css';

const TYPES = [
  { key: 'christmas', label: 'Christmas letter' },
  { key: 'end_of_year', label: 'End-of-year letter' },
];

export default function LetterEditor() {
  const { recipients, refresh } = useAdminData();
  const [params, setParams] = useSearchParams();

  const recipientId = params.get('recipient') ?? recipients[0]?.id ?? '';
  const type = params.get('type') === 'end_of_year' ? 'end_of_year' : 'christmas';
  const recipient = recipients.find((r) => r.id === recipientId);

  const [fields, setFields] = useState({ greeting: '', message: '', signature: '' });
  const [saved, setSaved] = useState('');
  const [letter, setLetter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [preview, setPreview] = useState(false);

  const dirty = serializeLetter(fields) !== saved;
  const recipientKey = recipient?.id;

  // Load the letter whenever the recipient or letter type changes.
  useEffect(() => {
    if (!recipient) return undefined;
    let cancelled = false;
    setLoading(true);
    setMsg(null);
    getLetter(recipient.id, type)
      .then((row) => {
        if (cancelled) return;
        const parsed = parseLetter(row?.content ?? '');
        const first = recipient.name.trim().split(/\s+/)[0];
        const next = {
          greeting: parsed.greeting || `Dear ${first},`,
          message: parsed.message,
          signature: parsed.signature,
        };
        setFields(next);
        setSaved(serializeLetter(next));
        setLetter(row);
      })
      .catch(() => {
        if (!cancelled) setMsg({ type: 'error', text: 'Couldn\u2019t load this letter. Refresh and try again.' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipientKey, type]);

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Close the preview with Escape.
  useEffect(() => {
    if (!preview) return undefined;
    const onKey = (e) => e.key === 'Escape' && setPreview(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  function go(nextRecipient, nextType) {
    if (dirty && !window.confirm('You have unsaved changes. Discard them?')) return;
    setParams({ recipient: nextRecipient, type: nextType });
  }

  async function onSave() {
    if (!letter) return;
    if (!fields.message.trim()) {
      setMsg({ type: 'error', text: 'Write a message before saving.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const content = serializeLetter(fields);
      await saveLetterContent(letter.id, content);
      setSaved(content);
      await refresh();
      setMsg({ type: 'ok', text: 'Saved.' });
    } catch {
      setMsg({ type: 'error', text: 'Couldn\u2019t save. Check your connection and try again.' });
    } finally {
      setSaving(false);
    }
  }

  const set = (field) => (e) => setFields((f) => ({ ...f, [field]: e.target.value }));

  if (recipients.length === 0) {
    return (
      <>
        <header className={s.pageHead}>
          <div>
            <h1 className={s.pageTitle}>Letter composition</h1>
            <p className={s.pageSub}>Write, preview and edit each season&rsquo;s letters per recipient.</p>
          </div>
        </header>
        <div className={s.card}>
          <p className={s.muted}>
            You need a recipient first. <Link to="/admin/recipients" className={s.link}>Add one here</Link>.
          </p>
        </div>
      </>
    );
  }

  const unlocked = letter ? new Date(letter.release_at) <= new Date() : false;
  const words = fields.message.trim() ? fields.message.trim().split(/\s+/).length : 0;

  return (
    <>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Letter composition</h1>
          <p className={s.pageSub}>Write, preview and edit each season&rsquo;s letters per recipient.</p>
        </div>
        <div className={s.btnRow}>
          <button className={`${s.btn} ${s.btnGhost}`} onClick={() => setPreview(true)} disabled={loading || !fields.message.trim()}>
            <Eye size={16} /> Preview letter
          </button>
          <button className={`${s.btn} ${s.btnPrimary}`} onClick={onSave} disabled={loading || saving || !dirty}>
            {saving ? <Loader2 size={16} className={s.spin} /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </header>

      <section className={s.card}>
        <div className={s.field}>
          <label className={s.label} htmlFor="e-recipient">Select recipient</label>
          <select id="e-recipient" className={s.select} value={recipientId}
            onChange={(e) => go(e.target.value, type)}>
            {recipients.map((r) => (
              <option key={r.id} value={r.id}>{r.name} · {r.code}</option>
            ))}
          </select>
        </div>

        <div className={s.tabs} role="tablist" aria-label="Letter type">
          {TYPES.map((t) => (
            <button key={t.key} role="tab" aria-selected={type === t.key}
              className={`${s.tab} ${type === t.key ? s.tabActive : ''}`}
              onClick={() => go(recipientId, t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {letter && (
          <p className={s.releaseBox}>
            {unlocked ? <LockOpen size={16} /> : <Lock size={16} />}
            <span>
              {unlocked ? 'Unlocked' : 'Unlocks'} {formatWhen(letter.release_at, recipient.timezone)} ({recipient.timezone}).
              Release time is fixed; you can keep editing the text at any time.
            </span>
          </p>
        )}

        {loading ? (
          <p className={s.stateMsg}><Loader2 size={16} className={s.spin} /> Loading letter…</p>
        ) : (
          <>
            <div className={s.field}>
              <label className={s.label} htmlFor="e-greeting">Greeting</label>
              <input id="e-greeting" className={s.input} value={fields.greeting} onChange={set('greeting')} maxLength={120} />
            </div>

            <div className={s.field}>
              <label className={s.label} htmlFor="e-message">Personalised message</label>
              <textarea id="e-message" className={`${s.textarea} ${s.serif}`} rows={14} value={fields.message}
                onChange={set('message')} placeholder="Write your letter here. Leave a blank line between paragraphs." />
              <span className={s.muted}>{words} word{words === 1 ? '' : 's'}</span>
            </div>

            <div className={s.field}>
              <label className={s.label} htmlFor="e-signature">Signature</label>
              <input id="e-signature" className={s.input} value={fields.signature} onChange={set('signature')}
                placeholder="e.g. With all my warmth, Beeps" maxLength={120} />
            </div>

            <p className={msg?.type === 'ok' ? s.formOk : s.formError} role={msg?.type === 'error' ? 'alert' : 'status'}>
              {msg?.text}
              {!msg && dirty ? 'You have unsaved changes.' : ''}
            </p>
                        <div className={s.mobileSave}>
              <button className={`${s.btn} ${s.btnPrimary}`} onClick={onSave} disabled={loading || saving || !dirty}>
                {saving ? <Loader2 size={16} className={s.spin} /> : <Save size={16} />}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </>
        )}
      </section>

      {preview && (
        <div className={s.overlay} onClick={() => setPreview(false)}>
          <div className={s.previewWrap} onClick={(e) => e.stopPropagation()}>
            <div className={s.previewBar}>
              <span>
                Preview only. {recipient.name} will see this from {letter ? formatWhen(letter.release_at, recipient.timezone) : 'release'}.
              </span>
              <button className={s.iconBtn} onClick={() => setPreview(false)} aria-label="Close preview">
                <X size={16} />
              </button>
            </div>
            <article className={s.paper}>
              <p className={s.paperGreeting}>{fields.greeting}</p>
              {fields.message.split(/\n{2,}/).map((para, i) => (
                <p key={i} className={s.paperBody}>{para}</p>
              ))}
              {fields.signature && <p className={s.paperSig}>{fields.signature}</p>}
            </article>
          </div>
        </div>
      )}
    </>
  );
}
