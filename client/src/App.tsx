import { Navigate, Outlet, Route, Routes } from "react-router";
import { useAuth } from "./auth/AuthContext";
import { Layout } from "./components/Layout";
import { EditExercisePage, NewExercisePage } from "./pages/ExerciseEditorPage";
import { ExerciseListPage } from "./pages/ExerciseListPage";
import { ExercisePage } from "./pages/ExercisePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

export function App() {
  const { user, status, retry } = useAuth();

  // Wait for the answer, so signed-in users don't see the sign-in page flash on refresh.
  if (status === "loading") {
    return (
      <main className="page">
        <p role="status">Loading…</p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="card">
        <h1>Can't load HintProof</h1>
        <p>The server isn't responding. Try again in a moment.</p>
        <button type="button" onClick={() => void retry()}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <Routes>
      {/* Signed-in pages. This is for convenience only: the API does the real access checks. */}
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<ExerciseListPage />} />
        <Route path="exercises/:id" element={<ExercisePage />} />
        <Route element={user?.role === "instructor" ? <Outlet /> : <Navigate to="/" replace />}>
          <Route path="exercises/new" element={<NewExercisePage />} />
          <Route path="exercises/:id/edit" element={<EditExercisePage />} />
        </Route>
      </Route>
      {/* Signed-out pages */}
      <Route element={user ? <Navigate to="/" replace /> : <Outlet />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
