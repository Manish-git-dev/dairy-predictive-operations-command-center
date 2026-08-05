import { useEffect, useState } from "react";

import {
  getAnomalies,
  getAnomalyExplanation,
  getAnomalyRisk,
} from "../api/aiApi";

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Unable to retrieve anomaly data";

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

export default function AnomalyRiskPage() {
  const [anomalies, setAnomalies] = useState([]);

  const [selectedAnomaly, setSelectedAnomaly] =
    useState(null);

  const [explanation, setExplanation] =
    useState(null);

  const [risk, setRisk] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [error, setError] = useState("");

  const loadAnomalies = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAnomalies();

      setAnomalies(
        Array.isArray(response?.data)
          ? response.data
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
    loadAnomalies();
  }, []);

  const viewDetails = async (anomaly) => {
    setSelectedAnomaly(anomaly);
    setExplanation(null);
    setRisk(null);
    setDetailsLoading(true);
    setError("");

    try {
      const [explanationResponse, riskResponse] =
        await Promise.all([
          getAnomalyExplanation(anomaly.id),
          getAnomalyRisk(anomaly.id),
        ]);

      setExplanation(
        explanationResponse?.data ?? null,
      );

      setRisk(riskResponse?.data ?? null);
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Anomaly & Risk Detection</h1>

          <p>
            Review unusual operational behaviour and
            AI-generated risk analysis.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAnomalies}
        >
          Refresh
        </button>
      </div>

      {loading && (
        <section className="panel">
          <p>Loading anomalies...</p>
        </section>
      )}

      {!loading && error && !selectedAnomaly && (
        <section className="panel error-message">
          <p>{error}</p>

          <button
            type="button"
            onClick={loadAnomalies}
          >
            Retry
          </button>
        </section>
      )}

      {!loading &&
        !error &&
        anomalies.length === 0 && (
          <section className="panel">
            <p>No anomalies detected.</p>
          </section>
        )}

      {!loading && anomalies.length > 0 && (
        <section className="panel">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Observed</th>
                  <th>Expected</th>
                  <th>Deviation</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {anomalies.map((anomaly) => (
                  <tr key={anomaly.id}>
                    <td>{anomaly.metric}</td>

                    <td>
                      {anomaly.observed_value ?? "—"}
                    </td>

                    <td>
                      {anomaly.expected_value ?? "—"}
                    </td>

                    <td>
                      {anomaly.deviation ?? "—"}
                    </td>

                    <td>
                      {formatLabel(
                        anomaly.severity,
                      )}
                    </td>

                    <td>
                      {formatLabel(anomaly.status)}
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          viewDetails(anomaly)
                        }
                      >
                        Analyse
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedAnomaly && (
        <section className="panel">
          <h2>
            Risk Analysis:{" "}
            {selectedAnomaly.metric}
          </h2>

          {detailsLoading && (
            <p>Generating AI analysis...</p>
          )}

          {!detailsLoading && error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          {!detailsLoading && !error && (
            <>
              <h3>Explanation</h3>

              {explanation ? (
                <pre>
                  {JSON.stringify(
                    explanation,
                    null,
                    2,
                  )}
                </pre>
              ) : (
                <p>
                  No explanation available.
                </p>
              )}

              <h3>Risk Drill-down</h3>

              {risk ? (
                <pre>
                  {JSON.stringify(risk, null, 2)}
                </pre>
              ) : (
                <p>
                  No risk information available.
                </p>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}
