// React context placeholder.
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import * as authService from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authService.getStoredUser());

  const [isLoading, setIsLoading] = useState(true);

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    authService.isAuthenticated(),
  );

  const clearSession = useCallback(() => {
    authService.clearAuth();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  /*
   * Restore the authenticated user when the application starts.
   *
   * If an access token exists, /auth/me is used to verify
   * that the session is still valid.
   */
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const accessToken = authService.getAccessToken();

      if (!accessToken) {
        if (isMounted) {
          setUser(null);
          setIsAuthenticated(false);
          setIsLoading(false);
        }

        return;
      }

      try {
        const currentUser = await authService.fetchCurrentUser();

        if (!isMounted) {
          return;
        }

        setUser(currentUser);
        setIsAuthenticated(true);
      } catch {
        /*
         * The access token may have expired.
         *
         * Try the refresh token once before removing
         * the authentication session.
         */
        try {
          await authService.refreshAccessToken();

          const currentUser = await authService.fetchCurrentUser();

          if (!isMounted) {
            return;
          }

          setUser(currentUser);
          setIsAuthenticated(true);
        } catch {
          if (isMounted) {
            clearSession();
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  const login = useCallback(async ({ email, password }) => {
    const authData = await authService.login({
      email,
      password,
    });

    setUser(authData.user);
    setIsAuthenticated(true);

    return authData.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.fetchCurrentUser();

    setUser(currentUser);

    return currentUser;
  }, []);

  /*
   * Permissions are returned inside the access JWT.
   * The backend also returns the sanitized user object.
   *
   * authService stores the user returned by the backend.
   * If the user object contains permissions, use them.
   * Otherwise permission-aware components can rely on
   * permissions populated by the authentication response.
   */
  const permissions = useMemo(() => {
    if (!Array.isArray(user?.permissions)) {
      return [];
    }

    return user.permissions;
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      permissions,
      isLoading,
      isAuthenticated,
      login,
      logout,
      refreshUser,
      clearSession,
    }),
    [
      user,
      permissions,
      isLoading,
      isAuthenticated,
      login,
      logout,
      refreshUser,
      clearSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
