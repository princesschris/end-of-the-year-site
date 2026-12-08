import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import AdminLogin from './AdminLayout.jsx';
import s from './admin.module.css';

export default function AdminGate({ children }) {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <div className={`${s.scope} ${s.center}`}>Loading…</div>;
  }
  if (!session) return <AdminLogin />;
  return children;
}