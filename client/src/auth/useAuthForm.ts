import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError } from "../api";

/** Handles sending, loading and errors for a form. The validation rules stay in one place: the API. */
export function useAuthForm(send: (data: FormData) => Promise<void>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [sending, setSending] = useState(false);

  // Take keyboard and screen reader users to the first problem.
  useEffect(() => {
    if (error) formRef.current?.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
  }, [error]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    setError(null);
    setSending(true);
    try {
      await send(data);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "Something went wrong. Please try again."));
    } finally {
      setSending(false);
    }
  }

  const fieldErrors = error?.fields ?? {};
  // Show the general message only when no field explains the problem.
  const formError = error && Object.keys(fieldErrors).length === 0 ? error.message : null;
  return { formRef, onSubmit, sending, fieldErrors, formError };
}
