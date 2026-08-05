import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

import AppLayout from "../components/layout/AppLayout";

import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";

import WorkflowQueuesPage from "../pages/WorkflowQueuesPage";
import TaskScenarioPage from "../pages/TaskScenarioPage";
import PreventiveActionsPage from "../pages/PreventiveActionsPage";

import ForecastRiskPage from "../pages/ForecastRiskPage";
import AnomalyRiskPage from "../pages/AnomalyRiskPage";
import PredictionsPage from "../pages/PredictionsPage";

import ReportsAnalyticsPage from "../pages/ReportsAnalyticsPage";
import NotificationsPage from "../pages/NotificationsPage";

import UserRoleManagementPage from "../pages/UserRoleManagementPage";
import AuditSettingsPage from "../pages/AuditSettingsPage";

import NotFoundPage from "../pages/NotFoundPage";

import { PERMISSIONS } from "../utils/permissions";
import { ROUTES } from "../utils/constants";

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />

            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

            <Route
              path={ROUTES.NOTIFICATIONS}
              element={<NotificationsPage />}
            />

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.WORKFLOW_READ]}
                />
              }
            >
              <Route path={ROUTES.WORKFLOWS} element={<WorkflowQueuesPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.TASK_READ]} />
              }
            >
              <Route path={ROUTES.TASKS} element={<TaskScenarioPage />} />

              <Route
                path={ROUTES.PREVENTIVE_ACTIONS}
                element={<PreventiveActionsPage />}
              />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.FORECAST_READ]}
                />
              }
            >
              <Route path={ROUTES.FORECASTS} element={<ForecastRiskPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.ANOMALY_READ]}
                />
              }
            >
              <Route path={ROUTES.ANOMALIES} element={<AnomalyRiskPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.AI_REVIEW]} />
              }
            >
              <Route path={ROUTES.PREDICTIONS} element={<PredictionsPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.REPORT_READ]}
                />
              }
            >
              <Route path={ROUTES.REPORTS} element={<ReportsAnalyticsPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.USER_MANAGE]}
                />
              }
            >
              <Route path={ROUTES.USERS} element={<UserRoleManagementPage />} />
            </Route>

            <Route
              element={
                <ProtectedRoute
                  requiredPermissions={[PERMISSIONS.SETTINGS_MANAGE]}
                />
              }
            >
              <Route path={ROUTES.SETTINGS} element={<AuditSettingsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
