import { Navigate } from 'react-router-dom';
import { loadSession } from '../lib/session';

export default function RequireSession({ children }) {
  return loadSession() ? <>{children}</> : <Navigate to="/access" replace />;
}