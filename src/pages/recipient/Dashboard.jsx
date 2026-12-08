import { useNavigate } from 'react-router-dom';
import GoldButton from '../../components/GoldButton/GoldButton';
import { clearSession, loadSession } from '../../lib/session';

// Temporary stub so the code-entry flow works end to end.
// Replaced by the full two-letter dashboard in a later batch.
export default function Dashboard() {
  const navigate = useNavigate();
  const session = loadSession();

  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '2rem' }}>
      <div style={{ display: 'grid', gap: '1rem', justifyItems: 'center' }}>
        <h1 style={{ fontSize: '2.6rem' }}>Waiting for you, {session?.name}.</h1>
        <p style={{ color: 'rgba(245,239,227,.7)' }}>Your letters will appear here.</p>
        <GoldButton
          variant="ghost"
          onClick={() => {
            clearSession();
            navigate('/');
          }}
        >
          Lock my letters
        </GoldButton>
      </div>
    </main>
  );
}