import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { LoadStatus } from "../components/LoadStatus";
import { listExercises, type ExerciseSummary } from "../exercises";
import { useLoad } from "../useLoad";

const loadFirstPage = () => listExercises();

export function ExerciseListPage() {
  const { user } = useAuth();
  const isInstructor = user?.role === "instructor";
  const { data, error, retry } = useLoad(loadFirstPage);

  return (
    <>
      <title>Exercises | HintProof</title>
      <div className="heading-row">
        <h1>Exercises</h1>
        {isInstructor && (
          <Link to="/exercises/new" className="button">
            New exercise
          </Link>
        )}
      </div>
      {data ? (
        <ExerciseList first={data.exercises} firstCursor={data.nextCursor} isInstructor={isInstructor} />
      ) : (
        <LoadStatus error={error} retry={retry} />
      )}
    </>
  );
}

type ListProps = { first: ExerciseSummary[]; firstCursor: string | null; isInstructor: boolean };

function ExerciseList({ first, firstCursor, isInstructor }: ListProps) {
  const [exercises, setExercises] = useState(first);
  const [cursor, setCursor] = useState(firstCursor);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function loadMore() {
    setLoading(true);
    setFailed(false);
    try {
      const next = await listExercises(cursor);
      setExercises((current) => [...current, ...next.exercises]);
      setCursor(next.nextCursor);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  if (exercises.length === 0) {
    return (
      <p>{isInstructor ? "There are no exercises yet. Create the first one." : "There are no exercises yet. Check back soon."}</p>
    );
  }

  return (
    <>
      <ul className="list">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <Link to={`/exercises/${exercise.id}`}>{exercise.title}</Link>
            {exercise.status === "draft" && <span className="tag">Draft</span>}
          </li>
        ))}
      </ul>
      {failed && (
        <p role="alert" className="alert">
          Couldn't load more exercises. Please try again.
        </p>
      )}
      {cursor && (
        <button type="button" className="secondary" onClick={() => void loadMore()} disabled={loading}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </>
  );
}
