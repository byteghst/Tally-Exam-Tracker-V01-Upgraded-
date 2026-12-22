import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

/**
 * Shown by the router whenever a screen throws. Replaces React Router's raw
 * "Unexpected Application Error" page with something readable. Uses plain
 * elements (no router hooks beyond useRouteError) so it still renders if the
 * rest of the app is in a bad state.
 */
export function RouteError() {
  const error = useRouteError();

  if (import.meta.env.DEV) {
    // Keep the real error available while developing.
    console.error(error);
  }

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const home = import.meta.env.BASE_URL;

  return (
    <div className="flex min-h-screen flex-col justify-center bg-surface px-6 py-10 text-ink">
      <div className="mx-auto w-full max-w-sm">
        <p className="eyebrow">{notFound ? 'Error 404' : 'Something went wrong'}</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight">
          {notFound ? 'That page is gone.' : 'Tally hit a snag.'}
        </h1>
        <p className="mt-4 text-ink-muted">
          {notFound
            ? "That page doesn't exist. Head back to the dashboard."
            : 'Your exams are safe. Reload to pick up where you left off.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-12 items-center justify-center rounded-control bg-accent px-5 text-base font-semibold text-accent-on transition-colors hover:bg-accent-hover active:bg-accent-pressed"
          >
            Reload
          </button>
          <a
            href={`${home}dashboard`}
            className="inline-flex h-12 items-center justify-center rounded-control bg-ink/[0.07] px-5 text-base font-semibold text-ink transition-colors hover:bg-ink/10"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
