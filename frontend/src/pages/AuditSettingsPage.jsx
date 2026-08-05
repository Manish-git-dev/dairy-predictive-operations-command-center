import { useCallback, useEffect, useState } from "react";

import {
  getAIConfiguration,
  getAuditLogs,
  getAuditSummary,
  getSettings,
  getSLARules,
  getThresholds,
} from "../api/adminApi";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load administration data"
  );
};

const displayValue = (value) => {
  if (value === null || value === undefined) {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

const AuditSettingsPage = () => {
  const [auditLogs, setAuditLogs] = useState([]);

  const [auditSummary, setAuditSummary] = useState(null);

  const [settings, setSettings] = useState([]);

  const [thresholds, setThresholds] = useState([]);

  const [slaRules, setSLARules] = useState([]);

  const [aiConfiguration, setAIConfiguration] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        getAuditLogs({
          page: 1,
          limit: 20,
        }),

        getAuditSummary(),
        getSettings(),
        getThresholds(),
        getSLARules(),
        getAIConfiguration(),
      ]);

      const [
        auditResult,
        summaryResult,
        settingsResult,
        thresholdResult,
        slaResult,
        aiResult,
      ] = results;

      if (auditResult.status === "fulfilled") {
        setAuditLogs(
          Array.isArray(auditResult.value?.data) ? auditResult.value.data : [],
        );
      }

      if (summaryResult.status === "fulfilled") {
        setAuditSummary(summaryResult.value?.data || null);
      }

      if (settingsResult.status === "fulfilled") {
        setSettings(
          Array.isArray(settingsResult.value?.data)
            ? settingsResult.value.data
            : [],
        );
      }

      if (thresholdResult.status === "fulfilled") {
        setThresholds(
          Array.isArray(thresholdResult.value?.data)
            ? thresholdResult.value.data
            : [],
        );
      }

      if (slaResult.status === "fulfilled") {
        setSLARules(
          Array.isArray(slaResult.value?.data) ? slaResult.value.data : [],
        );
      }

      if (aiResult.status === "fulfilled") {
        setAIConfiguration(aiResult.value?.data || null);
      }

      const failedResult = results.find(
        (result) => result.status === "rejected",
      );

      if (failedResult) {
        setError(getErrorMessage(failedResult.reason));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <section className="page">
        <h1>Audit & Settings</h1>
        <p>Loading administration data...</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Audit & Settings</h1>

          <p>Review audit activity and operational configuration.</p>
        </div>

        <button type="button" onClick={loadData}>
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <article className="card">
          <h3>Audit Events</h3>

          <strong>{auditSummary?.total ?? auditLogs.length}</strong>
        </article>

        <article className="card">
          <h3>Successful</h3>

          <strong>{auditSummary?.successful ?? 0}</strong>
        </article>

        <article className="card">
          <h3>Failed</h3>

          <strong>{auditSummary?.failed ?? 0}</strong>
        </article>

        <article className="card">
          <h3>Active Users</h3>

          <strong>
            {auditSummary?.active_users ?? auditSummary?.activeUsers ?? 0}
          </strong>
        </article>
      </div>

      <div className="card">
        <h2>Recent Audit Activity</h2>

        {auditLogs.length === 0 ? (
          <p>No audit activity found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Outcome</th>
                </tr>
              </thead>

              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      {log.created_at || log.createdAt
                        ? new Date(
                            log.created_at || log.createdAt,
                          ).toLocaleString()
                        : "—"}
                    </td>

                    <td>
                      {[log.first_name, log.last_name]
                        .filter(Boolean)
                        .join(" ") ||
                        log.email ||
                        "System"}
                    </td>

                    <td>{log.action || "—"}</td>

                    <td>{log.entity_type || log.entityType || "—"}</td>

                    <td>{log.outcome || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>System Configuration</h2>

        {settings.length === 0 ? (
          <p>No configuration entries found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Value</th>
                  <th>Last Updated</th>
                </tr>
              </thead>

              <tbody>
                {settings.map((setting) => (
                  <tr key={setting.id || setting.key}>
                    <td>{setting.key || setting.config_key}</td>

                    <td>
                      {displayValue(setting.value ?? setting.config_value)}
                    </td>

                    <td>
                      {setting.updatedAt || setting.updated_at
                        ? new Date(
                            setting.updatedAt || setting.updated_at,
                          ).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Operational Thresholds</h2>

        {thresholds.length === 0 ? (
          <p>No thresholds configured.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Warning</th>
                  <th>Critical</th>
                  <th>Operator</th>
                  <th>Enabled</th>
                </tr>
              </thead>

              <tbody>
                {thresholds.map((threshold) => (
                  <tr key={threshold.id}>
                    <td>{threshold.metric}</td>

                    <td>{threshold.warning_value}</td>

                    <td>{threshold.critical_value}</td>

                    <td>{threshold.operator}</td>

                    <td>{threshold.enabled ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>SLA Rules</h2>

        {slaRules.length === 0 ? (
          <p>No SLA rules configured.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Workflow</th>
                  <th>Target</th>
                  <th>Warning %</th>
                  <th>Enabled</th>
                </tr>
              </thead>

              <tbody>
                {slaRules.map((rule) => (
                  <tr key={rule.id}>
                    <td>{rule.workflow_type}</td>

                    <td>{rule.target_minutes} min</td>

                    <td>{rule.warning_percentage}%</td>

                    <td>{rule.enabled ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>AI Configuration</h2>

        {!aiConfiguration ? (
          <p>AI configuration unavailable.</p>
        ) : (
          <pre>{JSON.stringify(aiConfiguration, null, 2)}</pre>
        )}
      </div>
    </section>
  );
};

export default AuditSettingsPage;
