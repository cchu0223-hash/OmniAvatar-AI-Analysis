import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <span className="text-8xl font-extrabold leading-none text-background-muted tracking-tighter">
        404
      </span>
      <h1 className="mt-4 mb-2 text-xl font-semibold text-foreground">
        Page not found
      </h1>
      <p className="mb-8 max-w-[360px] text-foreground-secondary">
        The page you are looking for does not exist or has been moved.
      </p>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        onClick={() => navigate('/')}
      >
        Back to Home
      </button>
    </div>
  );
}
