import { useCallback, useEffect, useState } from "react";

import { getWorkflows, getWorkflowSummary } from "../api/workflowApi";

const workflowTypes = [
  "MILK_COLLECTION",
  "TESTING",
  "CHILLING",
  "TRANSPORT",
  "PROCESSING",
  "PACKAGING",
  "DISTRIBUTION",
  "SETTLEMENT",
  "FARMER_SUPPORT",
];

const statuses = [
  "PENDING",
  "IN_PROGRESS",
  "PENDING_REVIEW",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];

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
  "Unable to load workflows";

export default function WorkflowQueuesPage() {
  const [workflows, setWorkflows] = useState([]);
  const [summary, setSummary] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    workflowType: "",
    status: "",
    priority: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page: 1,
        limit: 20,
      };

      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params[key] = value;
        }
      });

      const [workflowResponse, summaryResponse] = await Promise.all([
        getWorkflows(params),
        getWorkflowSummary(),
      ]);

      setWorkflows(
        Array.isArray(workflowResponse?.data) ? workflowResponse.data : [],
      );

      setSummary(summaryResponse?.data || null);
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilter = (event) => {
    const { name, value } = event.target;

    setFilters((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const totals = summary?.totals || {};

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Workflow Queues</h1>
          <p>Monitor operational workflows across the dairy command centre.</p>
        </div>

        <button type="button" onClick={loadData}>
          Refresh
        </button>
      </div>

      <section className="summary-grid">
        <article className="summary-card">
          <span>Total</span>
          <strong>{totals.total ?? 0}</strong>
        </article>

        <article className="summary-card">
          <span>Open</span>
          <strong>{totals.open ?? 0}</strong>
        </article>

        <article className="summary-card">
          <span>In Progress</span>
          <strong>{totals.inProgress ?? 0}</strong>
        </article>

        <article className="summary-card">
          <span>Closed</span>
          <strong>{totals.closed ?? 0}</strong>
        </article>
      </section>

      <section className="panel">
        <div className="filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilter}
            placeholder="Search workflows"
          />

          <select
            name="workflowType"
            value={filters.workflowType}
            onChange={handleFilter}
          >
            <option value="">All workflow types</option>

            {workflowTypes.map((type) => (
              <option key={type} value={type}>
                {formatLabel(type)}
              </option>
            ))}
          </select>

          <select name="status" value={filters.status} onChange={handleFilter}>
            <option value="">All statuses</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatLabel(status)}
              </option>
            ))}
          </select>

          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilter}
          >
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        {loading && <p>Loading workflows...</p>}

        {!loading && error && (
          <div className="error-message">
            <p>{error}</p>

            <button type="button" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && workflows.length === 0 && (
          <p>No workflows found.</p>
        )}

        {!loading && !error && workflows.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Workflow</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Owner</th>
                  <th>Due</th>
                </tr>
              </thead>

              <tbody>
                {workflows.map((workflow) => (
                  <tr key={workflow.id}>
                    <td>{workflow.title || "—"}</td>

                    <td>
                      {formatLabel(
                        workflow.workflow_type ?? workflow.workflowType,
                      )}
                    </td>

                    <td>{formatLabel(workflow.status)}</td>

                    <td>{formatLabel(workflow.priority)}</td>

                    <td>
                      {workflow.owner_name ||
                        workflow.ownerName ||
                        "Unassigned"}
                    </td>

                    <td>
                      {workflow.due_at || workflow.dueAt
                        ? new Date(
                            workflow.due_at ?? workflow.dueAt,
                          ).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
