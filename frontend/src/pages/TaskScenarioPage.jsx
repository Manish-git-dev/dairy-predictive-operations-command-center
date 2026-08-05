import { useCallback, useEffect, useState } from "react";

import { getTasks } from "../api/taskApi";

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
  "Unable to load tasks";

export default function TaskScenarioPage() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      if (status) {
        params.status = status;
      }

      const response = await getTasks(params);

      setTasks(Array.isArray(response?.data) ? response.data : []);
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Task Scenarios</h1>
          <p>
            Review operational tasks, ownership, priority, and current status.
          </p>
        </div>

        <button type="button" onClick={loadTasks}>
          Refresh
        </button>
      </div>

      <section className="panel">
        <div className="filter-grid">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="COMPLETED">Completed</option>
            <option value="CLOSED">Closed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading && <p>Loading tasks...</p>}

        {!loading && error && (
          <div className="error-message">
            <p>{error}</p>

            <button type="button" onClick={loadTasks}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && tasks.length === 0 && <p>No tasks found.</p>}

        {!loading && !error && tasks.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Workflow</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Due</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => {
                  const owner =
                    [task.owner_first_name, task.owner_last_name]
                      .filter(Boolean)
                      .join(" ") || "Unassigned";

                  return (
                    <tr key={task.id}>
                      <td>
                        <strong>{task.title || "Untitled task"}</strong>

                        {task.description && <div>{task.description}</div>}
                      </td>

                      <td>
                        {formatLabel(task.workflow_type ?? task.workflowType)}
                      </td>

                      <td>{formatLabel(task.priority)}</td>

                      <td>{formatLabel(task.status)}</td>

                      <td>{owner}</td>

                      <td>
                        {task.due_at || task.dueAt
                          ? new Date(task.due_at ?? task.dueAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
