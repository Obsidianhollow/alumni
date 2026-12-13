import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import { adminRequest, formatDate, timeAgo } from "../api.js";
import { confirmDialog, promptDialog } from "../components/AdminDialog.jsx";

const ROLE_LABELS = {
  super_admin: "Super admin",
  admin: "Admin",
  content_manager: "Content manager",
};

const TABS = [
  { id: "admins", label: "Admins" },
  { id: "requests", label: "Access requests" },
  { id: "invitations", label: "Pending invitations" },
];

const inviteUrl = (token) =>
  `${window.location.origin}/admin/accept-invitation?token=${token}`;

// Keep only granted actions so stored permissions stay readable.
const grantedOnly = (permissions) =>
  Object.fromEntries(
    Object.entries(permissions)
      .map(([module, actions]) => [
        module,
        Object.fromEntries(
          Object.entries(actions || {}).filter(([, allowed]) => allowed === true)
        ),
      ])
      .filter(([, actions]) => Object.keys(actions).length)
  );

const countGranted = (permissions = {}) =>
  Object.values(permissions).reduce(
    (total, actions) =>
      total + Object.values(actions || {}).filter((allowed) => allowed === true).length,
    0
  );

function PermissionEditor({ catalog, role, permissions, onRoleChange, onToggle }) {
  return (
    <>
      <label className="admin-settings-field">
        <span>Role</span>
        <select value={role} onChange={(event) => onRoleChange(event.target.value)}>
          {catalog.roles.map((value) => (
            <option key={value} value={value}>
              {ROLE_LABELS[value]}
            </option>
          ))}
        </select>
      </label>

      <div className="admin-permission-grid">
        {Object.entries(catalog.permissions).map(([module, actions]) => (
          <div className="admin-permission-group" key={module}>
            <strong>{module}</strong>
            {actions.map((action) => (
              <label key={action}>
                <input
                  type="checkbox"
                  checked={permissions[module]?.[action] === true}
                  onChange={() => onToggle(module, action)}
                />
                {action.replaceAll("_", " ")}
              </label>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function AdminAccess() {
  const { admin: currentAdmin } = useOutletContext() || {};
  const isSuperAdmin =
    currentAdmin?.role === "super_admin" ||
    currentAdmin?.role === "Super Administrator";
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState("admins");
  const [catalog, setCatalog] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [requests, setRequests] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [editor, setEditor] = useState(null);
  const [inviteLink, setInviteLink] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestedTab = searchParams.get("tab");

  useEffect(() => {
    if (TABS.some((item) => item.id === requestedTab)) setTab(requestedTab);
  }, [requestedTab]);

  const loadAll = () =>
    Promise.all([
      adminRequest("/api/admin/admins"),
      adminRequest("/api/admin/access-requests"),
      adminRequest("/api/admin/invitations"),
    ])
      .then(([adminList, requestList, invitationList]) => {
        setAdmins(adminList);
        setRequests(requestList);
        setInvitations(invitationList);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    if (!isSuperAdmin) return;

    adminRequest("/api/admin/admins/permission-catalog")
      .then(setCatalog)
      .catch((err) => setError(err.message));
    loadAll();
  }, [isSuperAdmin]);

  if (currentAdmin && !isSuperAdmin) {
    return (
      <div className="admin-list-page">
        <div className="admin-list-header">
          <div>
            <h2>Admin Access</h2>
            <p>Only the super admin can manage admin accounts.</p>
          </div>
        </div>
      </div>
    );
  }

  const openEditor = (mode, target = {}) => {
    setError("");
    setMessage("");
    setInviteLink(null);
    setEditor({
      mode,
      target,
      fullName: target.fullName || "",
      email: target.email || "",
      role: target.role && target.role !== "super_admin" ? target.role : "admin",
      permissions: structuredClone(target.permissions || {}),
    });
  };

  const togglePermission = (module, action) =>
    setEditor((previous) => {
      const permissions = structuredClone(previous.permissions);
      permissions[module] = { ...permissions[module] };
      permissions[module][action] = !permissions[module][action];
      return { ...previous, permissions };
    });

  const run = async (action, successMessage) => {
    try {
      setBusy(true);
      setError("");
      const result = await action();
      setMessage(successMessage);
      await loadAll();
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const saveEditor = async (event) => {
    event.preventDefault();

    const body = {
      role: editor.role,
      permissions: grantedOnly(editor.permissions),
    };

    if (editor.mode === "edit") {
      const done = await run(
        () =>
          adminRequest(`/api/admin/admins/${editor.target._id}`, {
            method: "PATCH",
            body,
          }),
        "Permissions updated."
      );
      if (done) setEditor(null);
      return;
    }

    const result =
      editor.mode === "invite"
        ? await run(
            () =>
              adminRequest("/api/admin/invitations", {
                method: "POST",
                body: { ...body, fullName: editor.fullName, email: editor.email },
              }),
            "Invitation created. Share the link below with them."
          )
        : await run(
            () =>
              adminRequest(
                `/api/admin/access-requests/${editor.target._id}/approve`,
                { method: "PATCH", body }
              ),
            "Request approved. Share the invitation link below with them."
          );

    if (result) {
      setInviteLink({ email: result.email, url: inviteUrl(result.invitationToken) });
      setEditor(null);
    }
  };

  const toggleSuspended = async (target) => {
    const suspending = target.accountStatus !== "suspended";

    if (suspending) {
      const confirmed = await confirmDialog(
        `${target.fullName} will be signed out immediately.`,
        { title: "Suspend admin", confirmLabel: "Suspend", danger: true }
      );
      if (!confirmed) return;
    }

    run(
      () =>
        adminRequest(`/api/admin/admins/${target._id}`, {
          method: "PATCH",
          body: { accountStatus: suspending ? "suspended" : "active" },
        }),
      suspending ? "Admin suspended." : "Admin reactivated."
    );
  };

  const rejectRequest = async (request) => {
    const reason = await promptDialog(
      `Rejecting ${request.fullName}. A reason is optional.`,
      {
        title: "Reject access request",
        confirmLabel: "Reject request",
        danger: true,
        label: "Reason",
      }
    );

    if (reason === null) return;

    run(
      () =>
        adminRequest(`/api/admin/access-requests/${request._id}/reject`, {
          method: "PATCH",
          body: { reason },
        }),
      "Access request rejected."
    );
  };

  const revokeInvitation = async (invitation) => {
    const confirmed = await confirmDialog(
      `The invitation for ${invitation.email} will stop working.`,
      { title: "Revoke invitation", confirmLabel: "Revoke", danger: true }
    );
    if (!confirmed) return;

    run(
      () =>
        adminRequest(`/api/admin/invitations/${invitation._id}/revoke`, {
          method: "PATCH",
        }),
      "Invitation revoked."
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink.url);
      setMessage("Invitation link copied.");
    } catch {
      setError("Could not copy automatically. Please copy the link manually.");
    }
  };

  const editorTitle = {
    invite: "Invite a new admin",
    approve: `Approve access for ${editor?.target.fullName}`,
    edit: `Edit ${editor?.target.fullName}`,
  }[editor?.mode];

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Admin Access</h2>
          <p>Invite admins, review access requests and manage permissions.</p>
        </div>

        <button
          type="button"
          className="admin-button admin-button-primary"
          style={{ flex: "none" }}
          disabled={!catalog}
          onClick={() => openEditor("invite")}
        >
          Invite admin
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      {inviteLink && (
        <div className="admin-invite-link">
          <strong>Invitation link for {inviteLink.email} (valid for 48 hours)</strong>
          <code>{inviteLink.url}</code>
          <div className="admin-row-actions">
            <button type="button" className="admin-link-button" onClick={copyLink}>
              Copy link
            </button>
            <span>
              This link is shown only once. Emails are not sent automatically,
              so send it to them yourself.
            </span>
          </div>
        </div>
      )}

      {editor && catalog && (
        <form className="admin-settings-card admin-wide-card" onSubmit={saveEditor}>
          <div>
            <h3>{editorTitle}</h3>
            <p>
              Super admins always have full access. Other admins can only use
              the permissions ticked here.
            </p>
          </div>

          {editor.mode === "invite" && (
            <div className="admin-form-row">
              <label className="admin-settings-field">
                <span>Full name</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={editor.fullName}
                  onChange={(event) =>
                    setEditor({ ...editor, fullName: event.target.value })
                  }
                />
              </label>

              <label className="admin-settings-field">
                <span>Email</span>
                <input
                  type="email"
                  required
                  value={editor.email}
                  onChange={(event) =>
                    setEditor({ ...editor, email: event.target.value })
                  }
                />
              </label>
            </div>
          )}

          <PermissionEditor
            catalog={catalog}
            role={editor.role}
            permissions={editor.permissions}
            onRoleChange={(role) => setEditor({ ...editor, role })}
            onToggle={togglePermission}
          />

          <div className="admin-row-actions">
            <button
              type="submit"
              className="admin-button admin-button-primary"
              disabled={busy}
            >
              {editor.mode === "edit"
                ? "Save permissions"
                : editor.mode === "invite"
                  ? "Create invitation"
                  : "Approve and create invitation"}
            </button>
            <button
              type="button"
              className="admin-button admin-button-danger"
              disabled={busy}
              onClick={() => setEditor(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            {item.id === "requests" && requests.length > 0 && ` (${requests.length})`}
            {item.id === "invitations" && invitations.length > 0 && ` (${invitations.length})`}
          </button>
        ))}
      </div>

      <div className="admin-table-wrapper">
        {tab === "admins" && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Permissions</th>
                <th>Last login</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((item) => {
                const locked =
                  item.role === "super_admin" || item._id === currentAdmin?.id;

                return (
                  <tr key={item._id}>
                    <td><strong>{item.fullName}</strong></td>
                    <td>{item.email}</td>
                    <td>{ROLE_LABELS[item.role]}</td>
                    <td>
                      {item.role === "super_admin"
                        ? "All"
                        : `${countGranted(item.permissions)} granted`}
                    </td>
                    <td>{item.lastLoginAt ? timeAgo(item.lastLoginAt) : "Never"}</td>
                    <td>
                      <span className={`admin-badge badge-${item.accountStatus}`}>
                        {item.accountStatus}
                      </span>
                    </td>
                    <td>
                      {locked ? (
                        "—"
                      ) : (
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-link-button"
                            disabled={busy || !catalog}
                            onClick={() => openEditor("edit", item)}
                          >
                            Edit permissions
                          </button>
                          <button
                            type="button"
                            className={`admin-link-button ${
                              item.accountStatus === "suspended" ? "" : "admin-link-danger"
                            }`}
                            disabled={busy}
                            onClick={() => toggleSuspended(item)}
                          >
                            {item.accountStatus === "suspended" ? "Reactivate" : "Suspend"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {tab === "requests" && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Reason</th>
                <th>Requested</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-empty">
                    No pending access requests.
                  </td>
                </tr>
              )}
              {requests.map((request) => (
                <tr key={request._id}>
                  <td><strong>{request.fullName}</strong></td>
                  <td>{request.email}</td>
                  <td>{request.reason}</td>
                  <td>{timeAgo(request.createdAt)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-link-button"
                        disabled={busy || !catalog}
                        onClick={() => openEditor("approve", request)}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="admin-link-button admin-link-danger"
                        disabled={busy}
                        onClick={() => rejectRequest(request)}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "invitations" && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Invited by</th>
                <th>Expires</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invitations.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin-empty">
                    No pending invitations.
                  </td>
                </tr>
              )}
              {invitations.map((invitation) => (
                <tr key={invitation._id}>
                  <td><strong>{invitation.fullName}</strong></td>
                  <td>{invitation.email}</td>
                  <td>{ROLE_LABELS[invitation.role]}</td>
                  <td>{invitation.invitedBy?.fullName || "—"}</td>
                  <td>{formatDate(invitation.expiresAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-link-button admin-link-danger"
                      disabled={busy}
                      onClick={() => revokeInvitation(invitation)}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminAccess;
