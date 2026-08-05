import { NavLink } from "react-router-dom";

import usePermissions from "../../hooks/usePermissions";

import { ROUTES } from "../../utils/constants";

import { PERMISSIONS } from "../../utils/permissions";

const Sidebar = ({ open, onNavigate }) => {
  const { can } = usePermissions();

  const navigation = [
    {
      label: "Dashboard",
      path: ROUTES.DASHBOARD,
      permission: null,
    },
    {
      label: "Workflow Queues",
      path: ROUTES.WORKFLOWS,
      permission: PERMISSIONS.WORKFLOW_READ,
    },
    {
      label: "Tasks & Scenarios",
      path: ROUTES.TASKS,
      permission: PERMISSIONS.TASK_READ,
    },
    {
      label: "Preventive Actions",
      path: ROUTES.PREVENTIVE_ACTIONS,
      permission: PERMISSIONS.TASK_READ,
    },
    {
      label: "Forecast & Risk",
      path: ROUTES.FORECASTS,
      permission: PERMISSIONS.FORECAST_READ,
    },
    {
      label: "Anomaly & Risk",
      path: ROUTES.ANOMALIES,
      permission: PERMISSIONS.ANOMALY_READ,
    },
    {
      label: "AI Predictions",
      path: ROUTES.PREDICTIONS,
      permission: PERMISSIONS.AI_REVIEW,
    },
    {
      label: "Reports & Analytics",
      path: ROUTES.REPORTS,
      permission: PERMISSIONS.REPORT_READ,
    },
    {
      label: "Notifications",
      path: ROUTES.NOTIFICATIONS,
      permission: null,
    },
    {
      label: "Users & Roles",
      path: ROUTES.USERS,
      permission: PERMISSIONS.USER_MANAGE,
    },
    {
      label: "Audit & Settings",
      path: ROUTES.SETTINGS,
      permission: PERMISSIONS.SETTINGS_MANAGE,
    },
  ];

  const visibleNavigation = navigation.filter(
    (item) => !item.permission || can(item.permission),
  );

  return (
    <>
      {open && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onNavigate}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${open ? "sidebar--open" : ""}`}>
        <div className="sidebar__brand">
          <div className="sidebar__brand-mark">DP</div>

          <div>
            <strong>Dairy Predictive</strong>
            <span>Operations Center</span>
          </div>
        </div>

        <nav className="sidebar__navigation" aria-label="Main navigation">
          {visibleNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
