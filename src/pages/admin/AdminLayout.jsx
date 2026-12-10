import { NavLink, Outlet } from 'react-router-dom';
import {
  BellRing, ExternalLink, LayoutDashboard, Loader2, LogOut, MessageCircle, PenLine, Users,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminGate from './AdminGate';
import { AdminDataProvider, useAdminData } from './AdminContext';
import s from './admin.module.css';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/recipients', label: 'Recipients', icon: Users },
  { to: '/admin/letters', label: 'Letter editor', icon: PenLine },
  { to: '/admin/replies', label: 'Replies', icon: MessageCircle, badge: true },
  { to: '/admin/nudges', label: 'Nudge list', icon: BellRing },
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
          {links.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `${s.navLink} ${isActive ? s.navActive : ''}`}>
              <Icon size={17} /> {label}
              {badge && unreadReplies > 0 && (
                <span className={s.navBadge} aria-label={`${unreadReplies} new`}>{unreadReplies}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={s.sideFoot}>
          <a className={s.navLink} href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={17} /> View recipient site
          </a>
          <button className={s.navLink} onClick={() => supabase.auth.signOut()}>
            <LogOut size={17} /> Sign out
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