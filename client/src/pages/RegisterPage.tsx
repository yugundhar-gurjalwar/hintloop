import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useAuthForm } from "../auth/useAuthForm";
import { Field } from "../components/Field";

export function RegisterPage() {
  const { register } = useAuth();
  const form = useAuthForm((data) =>
    register({
      name: String(data.get("name")),
      email: String(data.get("email")),
      password: String(data.get("password")),
    }),
  );

  return (
    <main className="card">
      <title>Create an account | HintProof</title>
      <h1>Create an account</h1>
      <form ref={form.formRef} onSubmit={form.onSubmit} noValidate>
        {form.formError && (
          <p role="alert" className="alert">
            {form.formError}
          </p>
        )}
        <Field label="Name" name="name" autoComplete="name" error={form.fieldErrors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={form.fieldErrors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="Use at least 8 characters."
          error={form.fieldErrors.password}
        />
        <button type="submit" disabled={form.sending}>
          {form.sending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </main>
  );
}
