import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listRecipients } from '../../lib/adminApi';

const Ctx = createContext(null);

export const useAdminData = () => useContext(Ctx);

export function AdminDataProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', recipients: [], error: '' });

  const refresh = useCallback(async () => {
    try {
      const res = await listRecipients();
      setState({ status: 'ready', recipients: res.recipients, error: '' });
    } catch (err) {
      const forbidden = err.status === 401 || err.status === 403;
      setState((s) => ({ ...s, status: forbidden ? 'forbidden' : 'error', error: err.code }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>;
}
