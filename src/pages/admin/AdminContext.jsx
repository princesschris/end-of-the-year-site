import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listRecipients } from '../../lib/adminApi';
import { supabase } from '../../lib/supabase';

const Ctx = createContext(null);

export const useAdminData = () => useContext(Ctx);

export function AdminDataProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', recipients: [], error: '' });
  const [replies, setReplies] = useState([]);
  const [repliesStatus, setRepliesStatus] = useState('loading'); // loading | ready | error

  const refresh = useCallback(async () => {
    try {
      const res = await listRecipients();
      setState({ status: 'ready', recipients: res.recipients, error: '' });
    } catch (err) {
      const forbidden = err.status === 401 || err.status === 403;
      setState((s) => ({ ...s, status: forbidden ? 'forbidden' : 'error', error: err.code }));
    }
  }, []);

  const refreshReplies = useCallback(async () => {
    const { data, error } = await supabase
      .from('replies')
      .select('id, recipient_id, letter_id, reaction, message, created_at, updated_at, seen_at')
      .order('updated_at', { ascending: false });
    if (error) {
      setRepliesStatus((prev) => (prev === 'ready' ? prev : 'error'));
      return;
    }
    setReplies(data ?? []);
    setRepliesStatus('ready');
  }, []);

  // Mark replies as read (seen = true) or unread (seen = false).
  const markSeen = useCallback(async (ids, seen = true) => {
    const seenAt = seen ? new Date().toISOString() : null;
    const { error } = await supabase.from('replies').update({ seen_at: seenAt }).in('id', ids);
    if (error) throw error;
    setReplies((prev) => prev.map((r) => (ids.includes(r.id) ? { ...r, seen_at: seenAt } : r)));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Check for new replies now, then once a minute so the sidebar badge stays current.
  useEffect(() => {
    refreshReplies();
    const id = window.setInterval(refreshReplies, 60000);
    return () => window.clearInterval(id);
  }, [refreshReplies]);

  const unreadReplies = replies.filter((r) => !r.seen_at).length;

  return (
    <Ctx.Provider
      value={{ ...state, refresh, replies, repliesStatus, refreshReplies, markSeen, unreadReplies }}
    >
      {children}
    </Ctx.Provider>
  );
}