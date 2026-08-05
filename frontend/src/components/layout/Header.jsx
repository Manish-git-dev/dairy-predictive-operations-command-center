import { useState } from "react";
import { useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";

import { ROUTES } from "../../utils/constants";

const Header = ({ onMenuClick }) => {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.email ||
    "User";

  const role = user?.role || user?.roleName || user?.role_name || "";

  const handleLogout = async () => {
    if (loggingOut) {
      return;
    }

    try {
      setLoggingOut(true);

      await logout();

      navigate(ROUTES.LOGIN, {
        replace: true,
      });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="app-header">
      <div className="app-header__left">
        <button
          type="button"
          className="app-header__menu"
          onClick={onMenuClick}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <div>
          <h1 className="app-header__title">Operations Command Center</h1>

          <p className="app-header__subtitle">Dairy predictive operations</p>
        </div>
      </div>

      <div className="app-header__right">
        <button
          type="button"
          className="header-notification-button"
          onClick={() => navigate(ROUTES.NOTIFICATIONS)}
          aria-label="Notifications"
        >
          Notifications
        </button>

        <div className="header-user">
          <div className="header-user__avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="header-user__details">
            <strong>{displayName}</strong>

            {role && <span>{role}</span>}
          </div>
        </div>

        <button
          type="button"
          className="header-logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </header>
  );
};

export default Header;
