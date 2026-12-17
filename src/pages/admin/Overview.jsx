import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAdminData } from './AdminContext';
import { formatWhen, letterStatus } from '../../lib/format';
import s from './admin.module.css';

function LetterCell({ letter, tz }) {
  const status = letterStatus(letter);
  let detail = '';
  if (status.key === 'opened') detail = `Opened ${formatWhen(letter.first_opened_at, tz)}`;
  if (status.key === 'scheduled') detail = `Unlocks ${formatWhen(letter.release_at, tz)}`;
  if (status.key === 'unopened') detail = `Available since ${formatWhen(letter.release_at, tz)}`;

  return (
    <div className={s.cellStack}>
      <span className={`${s.chip} ${s['chip_' + status.key]}`}>{status.label}</span>
      {detail && <span className={s.muted}>{detail}</span>}
    </div>
  );
}

export default function Overview() {
  const { recipients } = useAdminData();

  const all = recipients.flatMap((r) => [r.christmas, r.end_of_year].filter(Boolean));
  const written = all.filter((l) => l.has_content);
  const christmasWritten = recipients.filter((r) => r.christmas?.has_content).length;
  const yearEndWritten = recipients.filter((r) => r.end_of_year?.has_content).length;
  const christmasOpened = recipients.filter((r) => r.christmas?.first_opened_at).length;
  const yearEndOpened = recipients.filter((r) => r.end_of_year?.first_opened_at).length;
  const opened = christmasOpened + yearEndOpened;
  const notOpened = written.filter((l) => !l.first_opened_at);
  const stillLocked = notOpened.filter((l) => new Date(l.release_at) > new Date()).length;
  const zones = new Set(recipients.map((r) => r.timezone)).size;

  const stats = [
    { label: 'Total recipients', value: recipients.length, note: `Across ${zones} timezone${zones === 1 ? '' : 's'}` },
    { label: 'Letters written', value: written.length, note: `${christmasWritten} Christmas · ${yearEndWritten} End-of-year` },
    { label: 'Letters opened', value: opened, note: `${christmasOpened} Christmas · ${yearEndOpened} End-of-year` },
    { label: 'Not yet opened', value: notOpened.length, note: `${stillLocked} still locked` },
  ];

  return (
    <>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.pageTitle}>Dashboard overview</h1>
          <p className={s.pageSub}>Track who has opened their letters and when each one unlocks.</p>
        </div>
        <Link to="/admin/recipients" className={`${s.btn} ${s.btnPrimary}`}>
          <Plus size={16} /> Add recipient
        </Link>
      </header>

      <section className={s.stats} aria-label="Summary">
        {stats.map((st) => (
          <div key={st.label} className={`${s.card} ${s.stat}`}>
            <span className={s.statLabel}>{st.label}</span>
            <span className={s.statValue}>{st.value}</span>
            <span className={s.muted}>{st.note}</span>
          </div>
        ))}
      </section>

      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.cardTitle}>Letter opening &amp; tracking</h2>
          <Link to="/admin/letters" className={s.link}>Open letter editor</Link>
        </div>

        {recipients.length === 0 ? (
          <p className={s.muted}>
            No recipients yet. <Link to="/admin/recipients" className={s.link}>Add your first recipient</Link> to get started.
          </p>
        ) : (
          <div className={s.tableWrap}>
            <table className={`${s.table} ${s.cards}`}>
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Code &amp; timezone</th>
                  <th>Christmas letter</th>
                  <th>End-of-year letter</th>
                </tr>
              </thead>
              <tbody>
                {recipients.map((r) => (
                  <tr key={r.id}>
                    <td className={s.nameCell}>{r.name}</td>
                    <td data-label="Code">
                      <div className={s.cellStack}>
                        <span className={s.mono}>{r.code}</span>
                        <span className={s.muted}>{r.timezone}</span>
                      </div>
                    </td>
                    <td data-label="Christmas"><LetterCell letter={r.christmas} tz={r.timezone} /></td>
                    <td data-label="End-of-year"><LetterCell letter={r.end_of_year} tz={r.timezone} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}