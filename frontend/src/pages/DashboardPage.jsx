import { useCallback, useEffect, useState } from "react";

import { getDashboard } from "../api/dashboardApi";

import DashboardKpiCard from "../components/dashboard/DashboardKpiCard";
import WorkflowSummary from "../components/dashboard/WorkflowSummary";
import RiskSummary from "../components/dashboard/RiskSummary";
import ResourceSummary from "../components/dashboard/ResourceSummary";
import KpiTrends from "../components/dashboard/KpiTrends";

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboard();

      setDashboard(response?.data ?? null);
    } catch (requestError) {
      const message =
        requestError?.response?.data?.error?.message ||
        requestError?.response?.data?.message ||
        requestError?.message ||
        "Unable to load dashboard.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="dashboard-state">
        <div className="dashboard-loader" />

        <p>Loading operations dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-state">
        <h2>Dashboard unavailable</h2>

        <p>{error}</p>

        <button
          type="button"
          className="dashboard-retry-button"
          onClick={loadDashboard}
        >
          Try again
        </button>
      </div>
    );
  }

  const kpis = dashboard?.kpis ?? {};

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-header__eyebrow">Operations Command Center</p>

          <h1>Dashboard</h1>

          <p>
            Monitor operational performance, workflow activity, predictive risk
            and resource capacity.
          </p>
        </div>

        <div className="dashboard-header__actions">
          {dashboard?.generatedAt && (
            <span>
              Updated {new Date(dashboard.generatedAt).toLocaleString()}
            </span>
          )}

          <button type="button" onClick={loadDashboard}>
            Refresh
          </button>
        </div>
      </header>

      <section className="dashboard-kpi-grid">
        <DashboardKpiCard
          title="Collection Volume"
          value={kpis.collectionVolume}
          unit="L"
          description="Current milk collection volume"
        />

        <DashboardKpiCard
          title="Fat Percentage"
          value={kpis.fatPercentage}
          unit="%"
          description="Average milk fat level"
        />

        <DashboardKpiCard
          title="SNF Percentage"
          value={kpis.snfPercentage}
          unit="%"
          description="Solids-not-fat performance"
        />

        <DashboardKpiCard
          title="Rejection Rate"
          value={kpis.rejectionRate}
          unit="%"
          description="Rejected milk percentage"
        />

        <DashboardKpiCard
          title="Chilling Time"
          value={kpis.chillingTimeMinutes}
          unit="min"
          description="Average chilling duration"
        />

        <DashboardKpiCard
          title="Plant Yield"
          value={kpis.plantYield}
          unit="%"
          description="Current plant yield"
        />

        <DashboardKpiCard
          title="Spoilage Rate"
          value={kpis.spoilageRate}
          unit="%"
          description="Current spoilage percentage"
        />

        <DashboardKpiCard
          title="Delivery SLA"
          value={kpis.deliverySlaPercentage}
          unit="%"
          description="Delivery SLA performance"
        />

        <DashboardKpiCard
          title="Payment Accuracy"
          value={kpis.paymentAccuracyPercentage}
          unit="%"
          description="Payment processing accuracy"
        />
      </section>

      <div className="dashboard-content-grid">
        <WorkflowSummary summary={dashboard?.workflowSummary} />

        <RiskSummary summary={dashboard?.riskSummary} />

        <ResourceSummary summary={dashboard?.resourceSummary} />
      </div>

      <KpiTrends trends={dashboard?.trends} />
    </div>
  );
};

export default DashboardPage;
