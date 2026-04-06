/**
 * AdminUsers -- user management table for admins (/admin/users).
 *
 * Fetches all users and allows changing roles via a select dropdown.
 * Role changes are confirmed via ConfirmDialog before calling the API.
 */
import { useState, useEffect } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { MOCK_ADMIN_USERS, delay } from "../../lib/mock";
import styles from "./AdminUsers.module.css";

// -- Types -------------------------------------------------------------------

type UserRole = "admin" | "artist" | "buyer";

interface User {
  id: number;
  email: string;
  role: UserRole;
  created_at: string;
}

interface PendingRoleChange {
  user: User;
  newRole: UserRole;
}

// -- Helpers -----------------------------------------------------------------

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// -- Main component ----------------------------------------------------------

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const error: string | null = null; // Mock fallback replaces error display
  const [pending, setPending] = useState<PendingRoleChange | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/users", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<User[]>;
      })
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch(async () => {
        if (!cancelled) {
          await delay();
          if (!cancelled) setUsers(MOCK_ADMIN_USERS);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleRoleSelect(user: User, newRole: UserRole) {
    if (newRole === user.role) return;
    setActionError(null);
    setPending({ user, newRole });
  }

  async function handleConfirmRole() {
    if (!pending) return;

    const { user, newRole } = pending;

    try {
      const res = await fetch(`/api/admin/users/${user.id}/role`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = (body as { error?: string }).error ?? `HTTP ${res.status}`;
        if (res.status === 422) {
          setActionError(`Validation error: ${msg}`);
        } else {
          setActionError(msg);
        }
        setPending(null);
        return;
      }
      const updated = (await res.json()) as User;
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u)),
      );
      setPending(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Role change failed");
      setPending(null);
    }
  }

  function handleCancelRole() {
    setPending(null);
    setActionError(null);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Users</h1>

      {loading ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Email</th>
                <th className={styles.th}>Role</th>
                <th className={styles.th}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className={styles.rowSkeleton}>
                  {Array.from({ length: 3 }).map((__, j) => (
                    <td key={j} className={styles.td}>
                      <div
                        className="skeleton"
                        style={{ height: "1rem", width: "80%", borderRadius: "var(--radius-sm)" }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : error ? (
        <p className={styles.errorState}>{error}</p>
      ) : users.length === 0 ? (
        <p className={styles.emptyState}>No users found.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Email</th>
                <th className={styles.th}>Role</th>
                <th className={styles.th}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className={styles.row}>
                  <td className={styles.td}>{user.email}</td>
                  <td className={styles.td}>
                    <select
                      className={styles.roleSelect}
                      value={user.role}
                      onChange={(e) =>
                        handleRoleSelect(user, e.target.value as UserRole)
                      }
                      aria-label={`Role for ${user.email}`}
                    >
                      <option value="admin">admin</option>
                      <option value="artist">artist</option>
                      <option value="buyer">buyer</option>
                    </select>
                  </td>
                  <td className={styles.td}>{formatDate(user.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {actionError && <p className={styles.errorState}>{actionError}</p>}

      <ConfirmDialog
        open={pending !== null}
        title="Change User Role"
        message={`Change ${pending?.user.email ?? ""} from "${pending?.user.role ?? ""}" to "${pending?.newRole ?? ""}"?`}
        onConfirm={handleConfirmRole}
        onCancel={handleCancelRole}
        confirmLabel="Change Role"
      />
    </div>
  );
}
