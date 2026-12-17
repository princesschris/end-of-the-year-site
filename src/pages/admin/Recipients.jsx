import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Loader2, Pencil, Trash2, Wand2 } from 'lucide-react';
import { useAdminData } from './AdminContext';
import InviteActions from './InviteActions';
import { deleteRecipient, saveRecipient } from '../../lib/adminApi';
import { browserTimezone, generateCode, timezoneOptions } from '../../lib/format';
import {
  DEFAULT_INVITE, buildInvite, cleanLink, defaultSiteLink, loadInviteTemplate, loadSiteLink,
  normaliseCode, saveInviteTemplate, saveSiteLink,
} from '../../lib/invite';
import s from './admin.module.css';

const blankForm = () => ({ id: null, name: '', code: '', timezone: browserTimezone() });

const ERRORS = {
  code_taken: 'That code is already used by another recipient. Choose a different one.',
  invalid_code: 'Choose an access code with at least 3 characters.',
  invalid_name: 'Enter the recipient\u2019s name.',
  invalid_timezone: 'Choose a valid timezone from the list.',
  network: 'Couldn\u2019t reach the server. Check your connection and try again.',
  unknown: 'Something went wrong. Try again in a moment.',
};

export default function Recipients() {
  const { recipients, refresh } = useAdminData();
  const zones = useMemo(timezoneOptions, []);
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [created, setCreated] = useState(null); // { name, code } of the recipient just created

  const [template, setTemplate] = useState(loadInviteTemplate);
  const [siteLink, setSiteLink] = useState(() => loadSiteLink() || defaultSiteLink());
  useEffect(() => saveInviteTemplate(template), [template]);
  useEffect(() => saveSiteLink(siteLink), [siteLink]);
  const link = cleanLink(siteLink);

  const editing = Boolean(form.id);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setMsg(null);
    setCreated(null);
    if (!form.name.trim()) return setMsg({ type: 'error', text: ERRORS.invalid_name });
    if (form.code.trim().length < 3) return setMsg({ type: 'error', text: ERRORS.invalid_code });

    setSaving(true);
    try {
      await saveRecipient({
        id: form.id ?? undefined,
        name: form.name,
        code: form.code,
        timezone: form.timezone,
      });
      await refresh();
      const code = normaliseCode(form.code);
      setMsg({
        type: 'ok',
        text: editing
          ? `Saved changes for ${form.name.trim()}.`
          : `Created ${form.name.trim()}. Their code is ${code}.`,
      });
      setCreated({ name: form.name.trim(), code });
      setForm(blankForm());
    } catch (err) {
      setMsg({ type: 'error', text: ERRORS[err.code] ?? ERRORS.unknown });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(r) {
    setMsg(null);
    setCreated(null);
    setForm({ id: r.id, name: r.name, code: r.code, timezone: r.timezone });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onDelete(r) {
    if (!window.confirm(`Delete ${r.name}? Their letters, replies and opening history will be removed too.`)) return;
    try {
      await deleteRecipient(r.id);
      if (form.id === r.id) setForm(blankForm());
      await refresh();
    } catch {
      setMsg({ type: 'error', text: 'Couldn\u2019t delete that recipient. Try again.' });
    }
  }

  function copyCode(r) {
    navigator.clipboard?.writeText(r.code).then(() => {
      setCopiedId(r.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    });
  }

  return (
    <>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Recipient management</h1>
          <p className={s.pageSub}>Create recipients, assign unique access codes and set their timezones.</p>
        </div>
      </header>

      <details className={`${s.card} ${s.details}`}>
        <summary className={s.summary}>
          Invitation message <span className={s.muted}>&middot; the text that &ldquo;Copy invite&rdquo; copies</span>
        </summary>

        <div className={s.detailsBody}>
          <div className={s.field}>
            <label className={s.label} htmlFor="i-link">Your site address</label>
            <input id="i-link" className={s.input} value={siteLink} onChange={(e) => setSiteLink(e.target.value)}
              placeholder="https://your-site.vercel.app" autoComplete="off" spellCheck={false} />
            {!link && (
              <span className={s.formError}>
                Add your live site address. The invite buttons stay off until you do, so a link that only
                works on your computer can never be sent.
              </span>
            )}
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="i-template">Message</label>
            <textarea id="i-template" className={s.textarea} rows={8} value={template}
              onChange={(e) => setTemplate(e.target.value)} />
            <span className={s.muted}>
              Placeholders: {'{name}'} (first name), {'{link}'} and {'{code}'}. Saved in this browser.{' '}
              <button type="button" className={s.textBtn} onClick={() => setTemplate(DEFAULT_INVITE)}>
                Reset to default
              </button>
            </span>
          </div>

          <div className={s.field}>
            <span className={s.label}>Preview</span>
            <p className={s.invitePreview}>
              {buildInvite(template, { name: 'Clara Bennett', code: 'CLARA-2512' }, link || 'https://your-site.vercel.app')}
            </p>
          </div>
        </div>
      </details>

      <div className={s.twoCol}>
        <form className={s.card} onSubmit={onSubmit} noValidate>
          <h2 className={s.cardTitle}>{editing ? 'Edit recipient' : 'Add new recipient'}</h2>

          <div className={s.field}>
            <label className={s.label} htmlFor="r-name">Full name</label>
            <input id="r-name" className={s.input} value={form.name} onChange={set('name')}
              placeholder="e.g. Arthur Pendelton" maxLength={80} />
          </div>

          <div className={s.field}>
            <div className={s.labelRow}>
              <label className={s.label} htmlFor="r-code">Unique access code</label>
              <button type="button" className={s.textBtn}
                onClick={() => setForm((f) => ({ ...f, code: generateCode(f.name) }))}>
                <Wand2 size={14} /> Auto-generate
              </button>
            </div>
            <input id="r-code" className={`${s.input} ${s.mono}`} value={form.code} onChange={set('code')}
              placeholder="e.g. ARTHUR-2512" maxLength={64} autoComplete="off" spellCheck={false} />
            <span className={s.muted}>Pick something meaningful. Codes ignore capitals and spaces.</span>
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="r-tz">Recipient timezone</label>
            <select id="r-tz" className={s.select} value={form.timezone} onChange={set('timezone')}>
              {!zones.includes(form.timezone) && <option value={form.timezone}>{form.timezone}</option>}
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
            <span className={s.muted}>Letters unlock at midnight in this timezone.</span>
          </div>

          <p className={msg?.type === 'ok' ? s.formOk : s.formError} role={msg?.type === 'error' ? 'alert' : 'status'}>
            {msg?.text}
          </p>

          {created && (
            <div className={s.inviteBar}>
              <span className={s.muted}>Ready to invite {created.name.split(/\s+/)[0]}?</span>
              <InviteActions recipient={created} template={template} link={link} />
            </div>
          )}

          <div className={s.btnRow}>
            <button className={`${s.btn} ${s.btnPrimary}`} type="submit" disabled={saving}>
              {saving && <Loader2 size={16} className={s.spin} />}
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create recipient'}
            </button>
            {editing && (
              <button type="button" className={`${s.btn} ${s.btnGhost}`}
                onClick={() => { setForm(blankForm()); setMsg(null); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2 className={s.cardTitle}>All recipients</h2>
            <span className={s.muted}>{recipients.length} active</span>
          </div>

          {recipients.length === 0 ? (
            <p className={s.muted}>No recipients yet. Add the first one using the form.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={`${s.table} ${s.cards}`}>
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Access code</th>
                    <th>Timezone</th>
                    <th>Letters</th>
                    <th><span className={s.srOnly}>Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {recipients.map((r) => (
                    <tr key={r.id}>
                      <td className={s.nameCell}>{r.name}</td>
                      <td data-label="Access code">
                        <span className={s.codeCell}>
                          <span className={s.mono}>{r.code}</span>
                          <button className={s.iconBtn} onClick={() => copyCode(r)} aria-label={`Copy code for ${r.name}`}>
                            {copiedId === r.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </span>
                      </td>
                      <td data-label="Timezone" className={s.muted}>{r.timezone}</td>
                      <td data-label="Letters">
                        <div className={s.cellStack}>
                          <span className={s.muted}>Christmas: {r.christmas?.has_content ? 'written' : 'not written'}</span>
                          <span className={s.muted}>End-of-year: {r.end_of_year?.has_content ? 'written' : 'not written'}</span>
                        </div>
                      </td>
                      <td>
                        <div className={s.rowActions}>
                          <InviteActions recipient={{ name: r.name, code: r.code }} template={template} link={link} />
                          <Link className={s.link} to={`/admin/letters?recipient=${r.id}`}>Edit letters</Link>
                          <button className={s.iconBtn} onClick={() => startEdit(r)} aria-label={`Edit ${r.name}`}>
                            <Pencil size={14} />
                          </button>
                          <button className={`${s.iconBtn} ${s.iconDanger}`} onClick={() => onDelete(r)} aria-label={`Delete ${r.name}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}