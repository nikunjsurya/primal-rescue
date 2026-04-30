import { useNavigate } from 'react-router-dom';

interface Props {
  title: string;
  subtitle?: string;
  back?: boolean;
  trailing?: React.ReactNode;
}

export function AppHeader({ title, subtitle, back = false, trailing }: Props) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 border-b border-ink-200 bg-ink-50/90 backdrop-blur-md dark:border-ink-700 dark:bg-ink-900/90">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {back && (
            <button
              onClick={() => navigate(-1)}
              className="-ml-2 rounded-full p-2 text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800"
              aria-label="Back"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}
          <div>
            <h1 className="text-lg leading-tight">{title}</h1>
            {subtitle && (
              <p className="text-xs text-ink-500 dark:text-ink-400">{subtitle}</p>
            )}
          </div>
        </div>
        {trailing}
      </div>
    </header>
  );
}
