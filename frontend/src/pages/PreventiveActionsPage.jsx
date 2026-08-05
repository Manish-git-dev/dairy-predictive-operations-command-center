import { useEffect, useState } from "react";

import { getTasks } from "../api/taskApi";

const activeStatuses = new Set([
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "PENDING_REVIEW",
]);

const formatLabel = (value) => {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Unable to load preventive actions";

export default function PreventiveActionsPage() {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActions = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getTasks();

      const tasks = Array.isArray(response?.data) ? response.data : [];

      setActions(tasks.filter((task) => activeStatuses.has(task.status)));
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActions();
  }, []);

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Preventive Actions</h1>
          <p>Active operational actions requiring attention or follow-up.</p>
        </div>

        <button type="button" onClick={loadActions}>
          Refresh
        </button>
      </div>

      {loading && <p>Loading preventive actions...</p>}

      {!loading && error && (
        <div className="error-message">
          <p>{error}</p>

          <button type="button" onClick={loadActions}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && actions.length === 0 && (
        <section className="panel">
          <p>No active preventive actions.</p>
        </section>
      )}

      {!loading && !error && actions.length > 0 && (
        <section className="card-grid">
          {actions.map((task) => (
            <article className="panel" key={task.id}>
              <h3>{task.title}</h3>

              <p>{task.description || "No description available."}</p>

              <dl>
                <dt>Workflow</dt>
                <dd>{formatLabel(task.workflow_type)}</dd>

                <dt>Priority</dt>
                <dd>{formatLabel(task.priority)}</dd>

                <dt>Status</dt>
                <dd>{formatLabel(task.status)}</dd>

                <dt>Due</dt>
                <dd>
                  {task.due_at
                    ? new Date(task.due_at).toLocaleString()
                    : "Not specified"}
                </dd>
              </dl>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
