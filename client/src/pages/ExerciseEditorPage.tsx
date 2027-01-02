import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError } from "../api";
import { Field, TextAreaField } from "../components/Field";
import { LoadStatus } from "../components/LoadStatus";
import { createExercise, getExercise, updateExercise, type Exercise, type ExerciseStatus } from "../exercises";
import { useLoad } from "../useLoad";
import { emptyRow, parseForm, toFormValues, type TestRow } from "./exerciseForm";

export function NewExercisePage() {
  return (
    <>
      <title>New exercise | HintProof</title>
      <h1>New exercise</h1>
      <ExerciseForm />
    </>
  );
}

export function EditExercisePage() {
  const { id = "" } = useParams();
  const { data: exercise, error, retry } = useLoad(useCallback(() => getExercise(id), [id]));

  return (
    <>
      <title>Edit exercise | HintProof</title>
      <h1>Edit exercise</h1>
      {exercise ? <ExerciseForm exercise={exercise} /> : <LoadStatus error={error} retry={retry} />}
    </>
  );
}

function ExerciseForm({ exercise }: { exercise?: Exercise }) {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(() => toFormValues(exercise));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // If a new exercise is created but publishing fails, trying again must not create a second copy.
  const savedId = useRef(exercise?.id);
  const isPublished = exercise?.status === "published";

  useEffect(() => {
    if (Object.keys(errors).length > 0) formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  const text = (name: "title" | "prompt" | "starterCode" | "entryPoint") => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  const changeRow = (key: number, change: Partial<TestRow>) =>
    setValues((v) => ({ ...v, tests: v.tests.map((row) => (row.key === key ? { ...row, ...change } : row)) }));

  function removeRow(key: number) {
    setValues((v) => ({ ...v, tests: v.tests.filter((row) => row.key !== key) }));
    // Error names contain row numbers, which have just changed.
    setErrors({});
  }

  async function save(status: ExerciseStatus) {
    const { input, errors: found } = parseForm(values);
    setMessage(null);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      savedId.current ??= (await createExercise(input)).id;
      await updateExercise(savedId.current, { ...input, status });
      await navigate(`/exercises/${savedId.current}`);
    } catch (err) {
      const problem = err instanceof ApiError ? err : new ApiError(0, "Something went wrong. Please try again.");
      setErrors(problem.fields);
      setMessage(Object.keys(problem.fields).length > 0 ? "Some fields need a change." : problem.message);
      setSaving(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!saving) void save(isPublished ? "published" : "draft");
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="wide-form">
      <Field label="Title" {...text("title")} />
      <TextAreaField label="Task" rows={5} {...text("prompt")} />
      <Field
        label="Function name"
        className="code"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        hint="Students must write a function with exactly this name."
        {...text("entryPoint")}
      />
      <TextAreaField label="Starter code (optional)" rows={5} className="code" spellCheck={false} {...text("starterCode")} />

      <h2>Tests</h2>
      {errors.tests && (
        <p role="alert" className="alert">
          {errors.tests}
        </p>
      )}
      {values.tests.map((row, i) => (
        <fieldset key={row.key}>
          <legend>Test {i + 1}</legend>
          <Field
            label="What it checks"
            name={`tests.${i}.name`}
            value={row.name}
            error={errors[`tests.${i}.name`]}
            onChange={(e) => changeRow(row.key, { name: e.target.value })}
          />
          <div className="pair">
            <Field
              label="Arguments"
              className="code"
              autoComplete="off"
              spellCheck={false}
              hint='Put text in double quotes. Example: [1, 2], "a"'
              name={`tests.${i}.args`}
              value={row.args}
              error={errors[`tests.${i}.args`]}
              onChange={(e) => changeRow(row.key, { args: e.target.value })}
            />
            <Field
              label="Expected result"
              className="code"
              autoComplete="off"
              spellCheck={false}
              name={`tests.${i}.expected`}
              value={row.expected}
              error={errors[`tests.${i}.expected`]}
              onChange={(e) => changeRow(row.key, { expected: e.target.value })}
            />
          </div>
          <div className="heading-row">
            <label className="check">
              <input
                type="checkbox"
                checked={row.hidden}
                onChange={(e) => changeRow(row.key, { hidden: e.target.checked })}
              />
              Hide from students
            </label>
            {values.tests.length > 1 && (
              <button type="button" className="secondary" onClick={() => removeRow(row.key)}>
                Remove<span className="sr-only"> test {i + 1}</span>
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="secondary"
        onClick={() => setValues((v) => ({ ...v, tests: [...v.tests, emptyRow()] }))}
      >
        Add a test
      </button>

      {message && (
        <p role="alert" className="alert">
          {message}
        </p>
      )}
      <div className="actions">
        <button type="submit" disabled={saving} className={isPublished ? undefined : "secondary"}>
          {isPublished ? "Save changes" : "Save draft"}
        </button>
        <button
          type="button"
          disabled={saving}
          className={isPublished ? "secondary" : undefined}
          onClick={() => void save(isPublished ? "draft" : "published")}
        >
          {isPublished ? "Save and unpublish" : "Publish"}
        </button>
        <Link to={exercise ? `/exercises/${exercise.id}` : "/"}>Cancel</Link>
      </div>
    </form>
  );
}
