import { useState } from "react";
import { Link, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";

/** The top bar and page frame for everyone who is signed in. */
export function Layout() {
  const { user, logout } = useAuth();
  const [failed, setFailed] = useState(false);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          HintProof
        </Link>
        <span className="who">
          {user?.name} ({user?.role})
        </span>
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
        <Outlet />
      </main>
    </>
  );
}
