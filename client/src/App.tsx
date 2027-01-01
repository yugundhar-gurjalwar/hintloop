import { useEffect, useState } from "react";

type Health = { status: string; db: "connected" | "disconnected" };

export function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/health", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Health check returned ${res.status}`);
        return res.json() as Promise<Health>;
      })
      .then(setHealth)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>HintLoop</h1>
      <p>Code feedback that gives hints, checked by an instructor.</p>
      <dl aria-live="polite">
        <dt>API</dt>
        <dd>{failed ? "not reachable" : health ? "running" : "checking"}</dd>
        <dt>Database</dt>
        <dd>{failed ? "unknown" : (health?.db ?? "checking")}</dd>
      </dl>
    </main>
  );
}
