import { Link } from "react-router";
import type { ApiError } from "../api";

/** What to show while a page's data is loading, or when it couldn't be loaded. */
export function LoadStatus({ error, retry }: { error: ApiError | null; retry: () => void }) {
  if (!error) return <p role="status">Loading…</p>;

  return (
    <div role="alert">
      <p>{error.message}</p>
      {error.status === 404 ? (
        <Link to="/">Back to exercises</Link>
      ) : (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
