import { NavLink, Outlet } from 'react-router-dom';
import {
  BellRing, ExternalLink, LayoutDashboard, Loader2, LogOut, MessageCircle, PenLine, Users,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminGate from './AdminGate';
import { AdminDataProvider, useAdminData } from './AdminContext';
import s from './admin.module.css';

// "short" is the label used in the phone tab bar.
const links = [
  { to: '/admin', label: 'Overview', short: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/recipients', label: 'Recipients', short: 'People', icon: Users },
  { to: '/admin/letters', label: 'Letter editor', short: 'Letters', icon: PenLine },
  { to: '/admin/replies', label: 'Replies', short: 'Replies', icon: MessageCircle, badge: true },
  { to: '/admin/nudges', label: 'Nudge list', short: 'Nudges', icon: BellRing },
];

function Frame() {
  const { status, refresh, unreadReplies } = useAdminData();

  return (
    <div className={`${s.scope} ${s.shell}`}>
      <aside className={s.side}>
        <div className={s.brand}>
          <span className={s.brandName}>Sender studio</span>
          <span className={s.brandSub}>Admin workspace</span>
        </div>

        <nav className={s.nav} aria-label="Admin">
          {links.map(({ to, label, short, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `${s.navLink} ${isActive ? s.navActive : ''}`}>
              <Icon size={18} />
              <span className={s.navLabel}>{label}</span>
              <span className={s.navShort}>{short}</span>
              {badge && unreadReplies > 0 && (
                <span className={s.navBadge} aria-label={`${unreadReplies} new`}>{unreadReplies}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={s.sideFoot}>
          <a className={s.navLink} href="/" target="_blank" rel="noreferrer"
            aria-label="View recipient site" title="View recipient site">
            <ExternalLink size={18} />
            <span className={s.navLabel}>View recipient site</span>
          </a>
          <button className={s.navLink} onClick={() => supabase.auth.signOut()}
            aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
            <span className={s.navLabel}>Sign out</span>
          </button>
        </div>
      </aside>

      <main className={s.main}>
        <div className={s.mainInner}>
          {status === 'loading' && (
            <p className={s.stateMsg}><Loader2 size={16} className={s.spin} /> Loading your workspace…</p>
          )}
          {status === 'forbidden' && (
            <div className={s.card}>
              <h2 className={s.cardTitle}>This account isn&rsquo;t an administrator</h2>
              <p className={s.muted}>
                Add this user&rsquo;s ID to the admins table in Supabase, or sign in with the admin account.
              </p>
            </div>
          )}
          {status === 'error' && (
            <div className={s.card}>
              <h2 className={s.cardTitle}>Couldn&rsquo;t load your workspace</h2>
              <p className={s.muted}>Check that the admin-recipients function is deployed, then try again.</p>
              <button className={`${s.btn} ${s.btnGhost}`} onClick={refresh}>Try again</button>
            </div>
          )}
          {status === 'ready' && <Outlet />}
        </div>
      </main>
    </div>
  );
}

export default function AdminShell() {
  return (
    <AdminGate>
      <AdminDataProvider>
        <Frame />
      </AdminDataProvider>
    </AdminGate>
  );
}