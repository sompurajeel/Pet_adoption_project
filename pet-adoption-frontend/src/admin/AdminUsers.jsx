import { useState } from "react";
import { api, errMsg } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Badge, Empty, ErrorNote, Loading, useConfirm, useLoad, useToast } from "../components/ui.jsx";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [query, setQuery] = useState("");
  const { data: users, loading, error, reload } = useLoad(async () => (await api.get("/api/users")).data, []);

  const setStatus = async (u, status) => {
    if (status === "INACTIVE") {
      const ok = await confirm({
        title: `Deactivate ${u.name}?`,
        body: "They won't be able to log in until you activate the account again.",
        confirmLabel: "Deactivate",
        danger: true,
      });
      if (!ok) return;
    }
    try {
      await api.patch(`/api/users/${u.id}/status`, null, { params: { status } });
      toast(`${u.name} is now ${status.toLowerCase()}.`);
      reload();
    } catch (e) {
      toast(errMsg(e, "Could not change the account status."), "error");
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const q = query.trim().toLowerCase();
  const shown = users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q));

  return (
    <>
      <h1 className="admin-title">Users</h1>
      <div className="filters">
        <input type="search" placeholder="Search by name or email" aria-label="Search users" value={query} onChange={(e) => setQuery(e.target.value)} />
        <span className="muted">{shown.length} of {users.length}</span>
      </div>
      {shown.length === 0 ? (
        <Empty title="No users match">Try a different name or email.</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>{u.phone || <span className="muted">None</span>}</td>
                  <td>{String(u.role).toLowerCase().replace("_", " ")}</td>
                  <td><Badge value={u.status} /></td>
                  <td className="actions">
                    {u.role === "ADMIN" || u.id === me.id ? (
                      <span className="muted">Not editable</span>
                    ) : u.status === "ACTIVE" ? (
                      <button className="btn danger-ghost small" onClick={() => setStatus(u, "INACTIVE")}>Deactivate</button>
                    ) : (
                      <button className="btn ghost small" onClick={() => setStatus(u, "ACTIVE")}>Activate</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
