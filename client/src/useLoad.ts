import { useCallback, useEffect, useState } from "react";
import { ApiError } from "./api";

type State<T> = { data: T | null; error: ApiError | null };

/** Loads data when the page opens. Wrap `load` in useCallback, so that it runs again only when it changes. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // If the person moves on before the answer arrives, ignore it instead of showing old data.
    let current = true;
    setState({ data: null, error: null });
    load().then(
      (data) => current && setState({ data, error: null }),
      (err: unknown) =>
        current &&
        setState({ data: null, error: err instanceof ApiError ? err : new ApiError(0, "Something went wrong.") }),
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  return { ...state, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
