import { useCallback, useEffect, useState } from "react";

import { getRoles, getUsers } from "../api/adminApi";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load users"
  );
};

const getRoleName = (user) => {
  return user.roleName || user.role_name || user.role?.name || user.role || "—";
};

const getUserName = (user) => {
  const firstName = user.firstName || user.first_name || "";

  const lastName = user.lastName || user.last_name || "";

  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || user.name || "—";
};

const UserRoleManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [usersResponse, rolesResponse] = await Promise.all([
        getUsers(),
        getRoles(),
      ]);

      setUsers(Array.isArray(usersResponse?.data) ? usersResponse.data : []);

      setRoles(Array.isArray(rolesResponse?.data) ? rolesResponse.data : []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredUsers = users.filter((user) => {
    const searchableText = [
      getUserName(user),
      user.email,
      getRoleName(user),
      user.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(search.trim().toLowerCase());

    const matchesStatus = !statusFilter || user.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <section className="page">
        <h1>User & Role Management</h1>
        <p>Loading users and roles...</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>User & Role Management</h1>

          <p>Manage command-center users and review role assignments.</p>
        </div>

        <button type="button" onClick={loadData}>
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <article className="card">
          <h3>Total Users</h3>
          <strong>{users.length}</strong>
        </article>

        <article className="card">
          <h3>Active Users</h3>

          <strong>
            {users.filter((user) => user.status === "ACTIVE").length}
          </strong>
        </article>

        <article className="card">
          <h3>Roles</h3>
          <strong>{roles.length}</strong>
        </article>

        <article className="card">
          <h3>Locked Users</h3>

          <strong>
            {users.filter((user) => user.status === "LOCKED").length}
          </strong>
        </article>
      </div>

      <div className="card">
        <h2>Users</h2>

        <div className="filter-row">
          <input
            type="search"
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All statuses</option>

            <option value="ACTIVE">Active</option>

            <option value="INACTIVE">Inactive</option>

            <option value="LOCKED">Locked</option>
          </select>
        </div>

        {filteredUsers.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{getUserName(user)}</td>

                    <td>{user.email || "—"}</td>

                    <td>{getRoleName(user)}</td>

                    <td>{user.status || "—"}</td>

                    <td>
                      {user.lastLoginAt || user.last_login_at
                        ? new Date(
                            user.lastLoginAt || user.last_login_at,
                          ).toLocaleString()
                        : "Never"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Available Roles</h2>

        {roles.length === 0 ? (
          <p>No roles available.</p>
        ) : (
          <div className="stats-grid">
            {roles.map((role) => (
              <article className="card" key={role.id}>
                <h3>{role.name}</h3>

                <p>{role.description || "No description available."}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default UserRoleManagementPage;
