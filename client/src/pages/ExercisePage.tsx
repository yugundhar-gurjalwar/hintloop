import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { LoadStatus } from "../components/LoadStatus";
import { getExercise, type Exercise, type ExerciseTest } from "../exercises";
import { useLoad } from "../useLoad";

export function ExercisePage() {
  const { id = "" } = useParams();
  const { data: exercise, error, retry } = useLoad(useCallback(() => getExercise(id), [id]));

  return (
    <>
      <p>
        <Link to="/">All exercises</Link>
      </p>
      {exercise ? <ExerciseDetails exercise={exercise} /> : <LoadStatus error={error} retry={retry} />}
    </>
  );
}

function ExerciseDetails({ exercise }: { exercise: Exercise }) {
  const visible = exercise.tests.filter((test) => !test.hidden);
  const hidden = exercise.tests.filter((test) => test.hidden);
  const hiddenCount = exercise.hiddenTestCount ?? hidden.length;

  return (
    <>
      <title>{`${exercise.title} | HintProof`}</title>
      <div className="heading-row">
        <h1>
          {exercise.title} {exercise.status === "draft" && <span className="tag">Draft</span>}
        </h1>
        {/* Only instructors receive a status. */}
        {exercise.status && (
          <Link to={`/exercises/${exercise.id}/edit`} className="button">
            Edit
          </Link>
        )}
      </div>
      <p className="prompt">{exercise.prompt}</p>

      <h2>Examples</h2>
      <TestTable tests={visible} entryPoint={exercise.entryPoint} />
      {hiddenCount > 0 && (
        <p>
          Your code will also be checked with {hiddenCount} hidden {hiddenCount === 1 ? "test" : "tests"}, so think about
          unusual inputs.
        </p>
      )}

      {hidden.length > 0 && (
        <>
          <h2>Hidden tests</h2>
          <p>Only instructors can see these.</p>
          <TestTable tests={hidden} entryPoint={exercise.entryPoint} />
        </>
      )}

      {exercise.starterCode && (
        <>
          <h2>Starter code</h2>
          <pre>
            <code>{exercise.starterCode}</code>
          </pre>
        </>
      )}
      <p className="note">Submitting code is coming soon.</p>
    </>
  );
}

function TestTable({ tests, entryPoint }: { tests: ExerciseTest[]; entryPoint: string }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Call</th>
            <th scope="col">Result</th>
            <th scope="col">What it checks</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((test, index) => (
            <tr key={index}>
              <td>
                <code>{`${entryPoint}(${test.args.map((arg) => JSON.stringify(arg)).join(", ")})`}</code>
              </td>
              <td>
                <code>{JSON.stringify(test.expected)}</code>
              </td>
              <td>{test.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
