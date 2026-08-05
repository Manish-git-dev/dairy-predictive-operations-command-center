import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import usePermissions from "../hooks/usePermissions";

import { ROUTES } from "../utils/constants";

const ProtectedRoute = ({
  requiredPermissions = [],
  requireAllPermissions = true,
}) => {
  const location = useLocation();

  const { isAuthenticated, isLoading } = useAuth();

  const { canAll, canAny } = usePermissions();

  /*
   * AuthContext verifies/restores the existing session
   * when the application first loads.
   *
   * We must wait until that process finishes before
   * deciding whether to redirect the user.
   */
  if (isLoading) {
    return (
      <main className="route-loading">
        <div className="route-loading__content">
          <div className="route-loading__spinner" aria-hidden="true" />

          <p>Loading Dairy Operations Command Center...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  /*
   * No permission requirements means that any
   * authenticated user may access the route.
   */
  if (requiredPermissions.length === 0) {
    return <Outlet />;
  }

  const allowed = requireAllPermissions
    ? canAll(...requiredPermissions)
    : canAny(...requiredPermissions);

  if (!allowed) {
    return (
      <Navigate
        to={ROUTES.DASHBOARD}
        replace
        state={{
          accessDenied: true,
        }}
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
