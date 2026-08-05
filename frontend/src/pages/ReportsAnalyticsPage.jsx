import { useCallback, useEffect, useState } from "react";

import {
  generateReport,
  getReports,
} from "../api/reportsApi";

const REPORT_TYPES = [
  "OPERATIONAL_COMMAND_CENTER",
  "DEMAND_FORECAST",
  "WORKLOAD_FORECAST",
  "ANOMALY_RISK",
  "RESOURCE_ASSIGNMENT",
  "PREDICTION_OUTCOME",
  "FARMER_PAYMENT",
  "DELIVERY_SLA",
  "CUSTOM",
];

const initialForm = {
  name: "",
  reportType: "OPERATIONAL_COMMAND_CENTER",
  format: "CSV",
  fromDate: "",
  toDate: "",
};

const formatDate = (value) => {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleString();
};

export default function ReportsAnalyticsPage() {
  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState(null);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");

  const [filters, setFilters] = useState({
    reportType: "",
    status: "",
  });

  const [form, setForm] = useState(initialForm);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (filters.reportType) {
        params.reportType = filters.reportType;
      }

      if (filters.status) {
        params.status = filters.status;
      }

      const response = await getReports(params);

      setReports(
        Array.isArray(response.data)
          ? response.data
          : [],
      );

      setMeta(response.meta || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.message ||
          err.message ||
          "Unable to load reports",
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleGenerateReport = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (
      !form.name ||
      !form.fromDate ||
      !form.toDate
    ) {
      setError(
        "Report name, from date and to date are required.",
      );
      return;
    }

    if (
      new Date(form.fromDate) >
      new Date(form.toDate)
    ) {
      setError(
        "From date cannot be later than to date.",
      );
      return;
    }

    try {
      setGenerating(true);

      await generateReport({
        name: form.name.trim(),
        reportType: form.reportType,
        format: form.format,
        fromDate: form.fromDate,
        toDate: form.toDate,
        filters: {},
        saveConfiguration: false,
      });

      setSuccessMessage(
        "Report request created successfully.",
      );

      setForm(initialForm);

      await loadReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.message ||
          err.message ||
          "Unable to generate report",
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Reports & Analytics</h1>

          <p>
            Generate and review operational reports.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success">
          {successMessage}
        </div>
      )}

      <section className="card">
        <h2>Generate Report</h2>

        <form
          className="form-grid"
          onSubmit={handleGenerateReport}
        >
          <label>
            Report Name
            <input
              name="name"
              value={form.name}
              onChange={handleFormChange}
              placeholder="Daily Operations Report"
              maxLength={200}
              required
            />
          </label>

          <label>
            Report Type
            <select
              name="reportType"
              value={form.reportType}
              onChange={handleFormChange}
            >
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label>
            Format
            <select
              name="format"
              value={form.format}
              onChange={handleFormChange}
            >
              <option value="CSV">CSV</option>
              <option value="PDF">PDF</option>
            </select>
          </label>

          <label>
            From Date
            <input
              type="date"
              name="fromDate"
              value={form.fromDate}
              onChange={handleFormChange}
              required
            />
          </label>

          <label>
            To Date
            <input
              type="date"
              name="toDate"
              value={form.toDate}
              onChange={handleFormChange}
              required
            />
          </label>

          <div>
            <button
              type="submit"
              disabled={generating}
            >
              {generating
                ? "Generating..."
                : "Generate Report"}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="page-header">
          <div>
            <h2>Report History</h2>

            <p>
              Previously requested reports.
            </p>
          </div>

          <div className="filters">
            <select
              name="reportType"
              value={filters.reportType}
              onChange={handleFilterChange}
            >
              <option value="">
                All report types
              </option>

              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">
                All statuses
              </option>

              <option value="PENDING">
                PENDING
              </option>

              <option value="COMPLETED">
                COMPLETED
              </option>

              <option value="FAILED">
                FAILED
              </option>
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <h3>No reports found</h3>

            <p>
              Generate your first report using the
              form above.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Format</th>
                  <th>Status</th>
                  <th>Requested</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.name}</td>

                    <td>
                      {report.report_type}
                    </td>

                    <td>{report.format}</td>

                    <td>
                      <span className="badge">
                        {report.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        report.created_at,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta?.pagination && (
          <p className="muted">
            Total reports:{" "}
            {meta.pagination.total}
          </p>
        )}
      </section>
    </main>
  );
}
