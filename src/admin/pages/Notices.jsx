import { useEffect, useRef, useState } from "react";

import { adminRequest, formatDate } from "../api.js";
import { confirmDialog } from "../components/AdminDialog.jsx";

function Notices() {
  const [notices, setNotices] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    adminRequest("/api/notices/admin")
      .then(setNotices)
      .catch((err) => setError(err.message))
      .finally(() => setLoaded(true));
  }, []);

  const showResult = (text) => {
    setError("");
    setMessage(text);
  };

  const handlePublish = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please choose an image or PDF.");
      return;
    }

    const form = new FormData();
    form.append("title", title.trim());
    form.append("file", file);

    try {
      setSaving(true);
      const notice = await adminRequest("/api/notices/admin", {
        method: "POST",
        body: form,
      });
      setNotices((previous) => [notice, ...previous]);
      setTitle("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showResult("Notice published.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (notice) => {
    try {
      setBusyId(notice._id);
      const updated = await adminRequest(`/api/notices/admin/${notice._id}`, {
        method: "PATCH",
        body: { isPublished: !notice.isPublished },
      });
      setNotices((previous) =>
        previous.map((item) =>
          item._id === notice._id ? { ...item, ...updated, createdBy: item.createdBy } : item
        )
      );
      showResult(updated.isPublished ? "Notice is now visible." : "Notice hidden.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (notice) => {
    const confirmed = await confirmDialog(
      `"${notice.title}" will be removed. This cannot be undone.`,
      { title: "Delete notice", confirmLabel: "Delete", danger: true }
    );
    if (!confirmed) return;

    try {
      setBusyId(notice._id);
      await adminRequest(`/api/notices/admin/${notice._id}`, {
        method: "DELETE",
      });
      setNotices((previous) => previous.filter((item) => item._id !== notice._id));
      showResult("Notice deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Notices</h2>
          <p>Notices shown on the home page Notice Board.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      <form className="admin-settings-card" onSubmit={handlePublish}>
        <div>
          <h3>Publish a notice</h3>
          <p>JPG, PNG, WEBP or PDF, up to 5 MB.</p>
        </div>

        <label className="admin-settings-field">
          <span>Title</span>
          <input
            type="text"
            maxLength={200}
            required
            value={title}
            disabled={saving}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <label className="admin-settings-field">
          <span>File</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            required
            disabled={saving}
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
        </label>

        <button
          type="submit"
          className="admin-button admin-button-primary"
          disabled={saving}
        >
          {saving ? "Publishing..." : "Publish notice"}
        </button>
      </form>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>File</th>
              <th>Published by</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loaded && notices.length === 0 && (
              <tr>
                <td colSpan={6} className="admin-empty">
                  No notices yet.
                </td>
              </tr>
            )}

            {notices.map((notice) => (
              <tr key={notice._id}>
                <td><strong>{notice.title}</strong></td>
                <td>
                  <a href={notice.file.url} target="_blank" rel="noreferrer">
                    {notice.file.mimeType === "application/pdf" ? "PDF" : "Image"}
                  </a>
                </td>
                <td>{notice.createdBy?.fullName || "—"}</td>
                <td>{formatDate(notice.createdAt)}</td>
                <td>
                  <span
                    className={`admin-badge ${notice.isPublished ? "badge-approved" : "badge-pending"}`}
                  >
                    {notice.isPublished ? "visible" : "hidden"}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-link-button"
                      disabled={busyId === notice._id}
                      onClick={() => togglePublished(notice)}
                    >
                      {notice.isPublished ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      className="admin-link-button admin-link-danger"
                      disabled={busyId === notice._id}
                      onClick={() => remove(notice)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Notices;
