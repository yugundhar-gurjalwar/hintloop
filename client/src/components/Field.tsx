import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Shared = { label: string; name: string; hint?: string; error?: string };
type InputProps = Shared & InputHTMLAttributes<HTMLInputElement>;
type TextAreaProps = Shared & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Field({ label, hint, error, ...input }: InputProps) {
  const control = describe(input.name, hint, error);
  return (
    <div className="field">
      <label htmlFor={input.name}>{label}</label>
      <input {...input} {...control} />
      <Note id={`${input.name}-note`} hint={hint} error={error} />
    </div>
  );
}

export function TextAreaField({ label, hint, error, ...input }: TextAreaProps) {
  const control = describe(input.name, hint, error);
  return (
    <div className="field">
      <label htmlFor={input.name}>{label}</label>
      <textarea {...input} {...control} />
      <Note id={`${input.name}-note`} hint={hint} error={error} />
    </div>
  );
}

/** Links a control to its label and note, so screen readers announce them together. */
function describe(name: string, hint?: string, error?: string) {
  return {
    id: name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${name}-note` : undefined,
  };
}

function Note({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  if (!error && !hint) return null;
  return (
    <p id={id} className={error ? "note note-error" : "note"}>
      {error ?? hint}
    </p>
  );
}
