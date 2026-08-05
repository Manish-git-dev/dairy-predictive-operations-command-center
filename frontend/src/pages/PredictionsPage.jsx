import { useEffect, useState } from "react";

import {
  getForecasts,
  getAnomalies,
} from "../api/aiApi";

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Unable to retrieve AI prediction data";

const formatLabel = (value) => {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
};

export default function PredictionsPage() {
  const [forecasts, setForecasts] = useState([]);
  const [anomalies, setAnomalies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [forecastResponse, anomalyResponse] =
        await Promise.all([
          getForecasts(),
          getAnomalies(),
        ]);

      setForecasts(
        Array.isArray(forecastResponse?.data)
          ? forecastResponse.data
          : [],
      );

      setAnomalies(
        Array.isArray(anomalyResponse?.data)
          ? anomalyResponse.data
          : [],
      );
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const criticalAnomalies = anomalies.filter(
    (item) => item.severity === "CRITICAL",
  ).length;

  const highAnomalies = anomalies.filter(
    (item) => item.severity === "HIGH",
  ).length;

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>AI Predictions</h1>

          <p>
            Monitor forecasting, anomaly detection and
            predictive operational intelligence.
          </p>
        </div>

        <button type="button" onClick={loadData}>
          Refresh
        </button>
      </div>

      <section className="summary-grid">
        <article className="summary-card">
          <span>Forecasts</span>
          <strong>{forecasts.length}</strong>
        </article>

        <article className="summary-card">
          <span>Anomalies</span>
          <strong>{anomalies.length}</strong>
        </article>

        <article className="summary-card">
          <span>High Risk</span>
          <strong>{highAnomalies}</strong>
        </article>

        <article className="summary-card">
          <span>Critical</span>
          <strong>{criticalAnomalies}</strong>
        </article>
      </section>

      {loading && (
        <section className="panel">
          <p>Loading AI predictions...</p>
        </section>
      )}

      {!loading && error && (
        <section className="panel error-message">
          <p>{error}</p>

          <button type="button" onClick={loadData}>
            Retry
          </button>
        </section>
      )}

      {!loading && !error && (
        <>
          <section className="panel">
            <h2>Recent Forecasts</h2>

            {forecasts.length === 0 ? (
              <p>No forecasts available.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Forecast</th>
                      <th>Type</th>
                      <th>Confidence</th>
                      <th>Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {forecasts
                      .slice(0, 10)
                      .map((forecast) => (
                        <tr key={forecast.id}>
                          <td>
                            {forecast.metric ||
                              forecast.target_metric ||
                              forecast.forecast_type ||
                              "Forecast"}
                          </td>

                          <td>
                            {formatLabel(
                              forecast.forecast_type ||
                                forecast.type,
                            )}
                          </td>

                          <td>
                            {forecast.confidence ??
                              "—"}
                          </td>

                          <td>
                            {forecast.created_at ||
                            forecast.generated_at
                              ? new Date(
                                  forecast.created_at ||
                                    forecast.generated_at,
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

          <section className="panel">
            <h2>Recent Anomalies</h2>

            {anomalies.length === 0 ? (
              <p>No anomalies detected.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Confidence</th>
                      <th>Detected</th>
                    </tr>
                  </thead>

                  <tbody>
                    {anomalies
                      .slice(0, 10)
                      .map((anomaly) => (
                        <tr key={anomaly.id}>
                          <td>
                            {anomaly.metric || "—"}
                          </td>

                          <td>
                            {formatLabel(
                              anomaly.severity,
                            )}
                          </td>

                          <td>
                            {formatLabel(
                              anomaly.status,
                            )}
                          </td>

                          <td>
                            {anomaly.confidence ??
                              "—"}
                          </td>

                          <td>
                            {anomaly.detected_at
                              ? new Date(
                                  anomaly.detected_at,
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
        </>
      )}
    </main>
  );
}
