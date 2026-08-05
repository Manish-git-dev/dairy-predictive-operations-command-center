import { useEffect, useState } from "react";

import {
  getForecasts,
  getCapacityForecast,
} from "../api/aiApi";

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Unable to retrieve forecast data";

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

const displayValue = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

export default function ForecastRiskPage() {
  const [forecasts, setForecasts] = useState([]);
  const [capacity, setCapacity] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadForecasts = async () => {
    setLoading(true);
    setError("");

    try {
      const [forecastResponse, capacityResponse] =
        await Promise.all([
          getForecasts(),
          getCapacityForecast(),
        ]);

      setForecasts(
        Array.isArray(forecastResponse?.data)
          ? forecastResponse.data
          : [],
      );

      setCapacity(capacityResponse?.data ?? null);
    } catch (requestError) {
      console.error(requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecasts();
  }, []);

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Forecast & Capacity Risk</h1>

          <p>
            Review operational forecasts and future
            capacity requirements.
          </p>
        </div>

        <button
          type="button"
          onClick={loadForecasts}
        >
          Refresh
        </button>
      </div>

      {loading && (
        <section className="panel">
          <p>Loading forecasts...</p>
        </section>
      )}

      {!loading && error && (
        <section className="panel error-message">
          <p>{error}</p>

          <button
            type="button"
            onClick={loadForecasts}
          >
            Retry
          </button>
        </section>
      )}

      {!loading && !error && (
        <>
          <section className="panel">
            <h2>Capacity Forecast</h2>

            {!capacity ? (
              <p>
                No capacity forecast currently available.
              </p>
            ) : Array.isArray(capacity) ? (
              capacity.length === 0 ? (
                <p>
                  No capacity forecast currently
                  available.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Resource</th>
                        <th>Available</th>
                        <th>Expected</th>
                        <th>Risk</th>
                      </tr>
                    </thead>

                    <tbody>
                      {capacity.map((item, index) => (
                        <tr
                          key={
                            item.id ||
                            item.resource_id ||
                            index
                          }
                        >
                          <td>
                            {displayValue(
                              item.resource_type ||
                                item.resourceType,
                            )}
                          </td>

                          <td>
                            {displayValue(
                              item.available_capacity ||
                                item.availableCapacity,
                            )}
                          </td>

                          <td>
                            {displayValue(
                              item.planned_workload ||
                                item.expected_workload ||
                                item.plannedWorkload,
                            )}
                          </td>

                          <td>
                            {formatLabel(
                              item.risk_level ||
                                item.riskLevel,
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              <pre>
                {JSON.stringify(capacity, null, 2)}
              </pre>
            )}
          </section>

          <section className="panel">
            <h2>Forecast History</h2>

            {forecasts.length === 0 ? (
              <p>No forecast records found.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th>Forecast Value</th>
                      <th>Confidence</th>
                      <th>Horizon</th>
                      <th>Generated</th>
                    </tr>
                  </thead>

                  <tbody>
                    {forecasts.map((forecast) => (
                      <tr key={forecast.id}>
                        <td>
                          {forecast.metric ||
                            forecast.target_metric ||
                            "—"}
                        </td>

                        <td>
                          {displayValue(
                            forecast.predicted_value ||
                              forecast.forecast_value ||
                              forecast.value,
                          )}
                        </td>

                        <td>
                          {displayValue(
                            forecast.confidence,
                          )}
                        </td>

                        <td>
                          {displayValue(
                            forecast.horizon ||
                              forecast.horizon_days,
                          )}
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
        </>
      )}
    </main>
  );
}
