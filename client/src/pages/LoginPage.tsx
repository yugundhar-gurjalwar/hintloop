import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useAuthForm } from "../auth/useAuthForm";
import { Field } from "../components/Field";

export function LoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const form = useAuthForm((data) =>
    login({ email: String(data.get("email")), password: String(data.get("password")) }),
  );

  return (
    <main className="card">
      <title>Sign in | HintProof</title>
      <h1>Sign in</h1>
      <form ref={form.formRef} onSubmit={form.onSubmit} noValidate>
        {form.formError && (
          <p role="alert" className="alert">
            {form.formError}
          </p>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" error={form.fieldErrors.email} />
        <Field
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          error={form.fieldErrors.password}
        />
        <label className="check">
          <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
          Show password
        </label>
        <button type="submit" disabled={form.sending}>
          {form.sending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </main>
  );
}
