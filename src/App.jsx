import { Route, Routes, useLocation } from 'react-router-dom';
import AtmosphericBackground from './components/AtmosphericBackground/AtmosphericBackground';
import RequireSession from './components/RequireSession';
import Landing from './pages/public/Landing';
import AccessCode from './pages/public/AccessCode';
import NotBuilt from './pages/public/NotBuilt';
import Dashboard from './pages/recipient/Dashboard';
import ChristmasLetter from './pages/recipient/ChristmasLetter';
import EndOfYearLetter from './pages/recipient/EndOfYearLetter';
import AdminShell from './pages/admin/AdminLayout';
import Overview from './pages/admin/Overview';
import Recipients from './pages/admin/Recipients';
import LetterEditor from './pages/admin/LetterEditor';
import Replies from './pages/admin/Replies';
import Nudges from './pages/admin/Nudges';

function BackgroundHost() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  const variant = pathname.startsWith('/letters/end-of-year') ? 'newyear' : 'christmas';
  return <AtmosphericBackground variant={variant} />;
}

export default function App() {
  return (
    <>
      <BackgroundHost />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/access" element={<AccessCode />} />
        <Route
          path="/dashboard"
          element={
            <RequireSession>
              <Dashboard />
            </RequireSession>
          }
        />
        <Route
          path="/letters/christmas"
          element={
            <RequireSession>
              <ChristmasLetter />
            </RequireSession>
          }
        />
        <Route
          path="/letters/end-of-year"
          element={
            <RequireSession>
              <EndOfYearLetter />
            </RequireSession>
          }
        />

        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Overview />} />
          <Route path="recipients" element={<Recipients />} />
          <Route path="letters" element={<LetterEditor />} />
          <Route path="replies" element={<Replies />} />
          <Route path="nudges" element={<Nudges />} />
        </Route>

        <Route path="*" element={<NotBuilt title="Page not found" />} />
      </Routes>
    </>
  );
}