import { AppHeader } from './AppHeader';

interface Props {
  title: string;
}

// Render a brief skeleton while logs are still hydrating from IndexedDB.
// Without this gate, check-in forms initialize their useState() values from
// a placeholder empty log, and the first save overwrites real saved fields
// with empty/null values.
export function CheckInLoading({ title }: Props) {
  return (
    <>
      <AppHeader title={title} subtitle="Loading…" back />
      <main className="mx-auto flex max-w-xl flex-col gap-3 px-4 py-4">
        <div className="card h-24 animate-pulse" />
        <div className="card h-24 animate-pulse" />
        <div className="card h-24 animate-pulse" />
      </main>
    </>
  );
}
