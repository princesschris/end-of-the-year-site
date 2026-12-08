import GoldButton from '../../components/GoldButton/GoldButton';

export default function NotBuilt({ title }) {
  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '2rem' }}>
      <div style={{ display: 'grid', gap: '1rem', justifyItems: 'center' }}>
        <h1 style={{ fontSize: '2.4rem' }}>{title}</h1>
        <p style={{ color: 'rgba(245,239,227,.7)' }}>This page is coming in the next build step.</p>
        <GoldButton to="/" variant="ghost">Back home</GoldButton>
      </div>
    </main>
  );
}