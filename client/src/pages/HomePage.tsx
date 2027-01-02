import { useState } from "react";
import { useAuth } from "../auth/AuthContext";

export function HomePage() {
  const { user, logout } = useAuth();
  const [failed, setFailed] = useState(false);
  if (!user) return null;

  return (
    <>
      <title>HintProof</title>
      <header className="topbar">
        <strong>HintProof</strong>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setFailed(false);
            logout().catch(() => setFailed(true));
          }}
        >
          Sign out
        </button>
      </header>
      <main className="page">
        {failed && (
          <p role="alert" className="alert">
            You're still signed in, because the server couldn't be reached. Please try again.
          </p>
        )}
        <h1>Hi, {user.name}</h1>
        <p>You're signed in as {user.role === "instructor" ? "an instructor" : "a student"}.</p>
        <p>Exercises will appear here soon.</p>
      </main>
    </>
  );
}
