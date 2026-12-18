import { useEffect, useState } from "react";

import { adminRequest, formatDate } from "../api.js";
import { confirmDialog } from "../components/AdminDialog.jsx";

const emptyForm = {
  title: "",
  category: "",
  description: "",
  eventDate: "",
  time: "",
  venue: "",
  imageHeading: "",
  registrationUrl: "",
  showPopup: false,
  isPublished: true,
};

const toDateInput = (value) => (value ? String(value).slice(0, 10) : "");

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [popupImage, setPopupImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminRequest("/api/events/admin")
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoaded(true));
  }, []);

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const edit = (item) => {
    setEditingId(item._id);
    setImage(null);
    setPopupImage(null);
    setError("");
    setMessage("");
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      eventDate: toDateInput(item.eventDate),
      time: item.time || "",
      venue: item.venue || "",
      imageHeading: item.imageHeading || "",
      registrationUrl: item.registrationUrl || "",
      showPopup: Boolean(item.showPopup),
      isPublished: item.isPublished,
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      body.append(
        key,
        key === "isPublished" || key === "showPopup" ? String(value) : value
      );
    });
    if (image) body.append("image", image);
    if (popupImage) body.append("popupImage", popupImage);

    try {
      setSaving(true);
      const saved = await adminRequest(
        editingId ? `/api/events/admin/${editingId}` : "/api/events/admin",
        { method: editingId ? "PATCH" : "POST", body }
      );
      setEvents((previous) =>
        editingId
          ? previous.map((item) => (item._id === editingId ? saved : item))
          : [saved, ...previous]
      );
      setForm(emptyForm);
      setImage(null);
      setPopupImage(null);
      setEditingId(null);
      setMessage(editingId ? "Event updated." : "Event created.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const confirmed = await confirmDialog(
      `"${item.title}" will be removed from the public events page.`,
      { title: "Delete event", confirmLabel: "Delete", danger: true }
    );
    if (!confirmed) return;

    try {
      setBusyId(item._id);
      await adminRequest(`/api/events/admin/${item._id}`, { method: "DELETE" });
      setEvents((previous) => previous.filter((event) => event._id !== item._id));
      if (editingId === item._id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      setMessage("Event deleted.");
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
          <h2>Events</h2>
          <p>Shown on the home page and the events page. One published event can open as the landing popup.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      <form className="admin-settings-card admin-wide-card" onSubmit={save}>
        <h3>{editingId ? "Edit event" : "Add an event"}</h3>
        <div className="admin-form-row">
          <label className="admin-settings-field">
            <span>Title</span>
            <input name="title" required maxLength={150} value={form.title} onChange={update} />
          </label>
          <label className="admin-settings-field">
            <span>Category</span>
            <input name="category" required maxLength={80} value={form.category} onChange={update} />
          </label>
          <label className="admin-settings-field">
            <span>Date</span>
            <input name="eventDate" type="date" required value={form.eventDate} onChange={update} />
          </label>
        </div>
        <div className="admin-form-row">
          <label className="admin-settings-field">
            <span>Time</span>
            <input name="time" maxLength={80} value={form.time} onChange={update} />
          </label>
          <label className="admin-settings-field">
            <span>Venue</span>
            <input name="venue" maxLength={200} value={form.venue} onChange={update} />
          </label>
          <label className="admin-settings-field">
            <span>Image heading</span>
            <input name="imageHeading" maxLength={120} value={form.imageHeading} onChange={update} />
          </label>
        </div>
        <label className="admin-settings-field">
          <span>Description</span>
          <textarea
            name="description"
            required
            maxLength={2000}
            rows={4}
            value={form.description}
            onChange={update}
          />
        </label>
        <label className="admin-settings-field">
          <span>Registration link</span>
          <input
            name="registrationUrl"
            type="url"
            maxLength={500}
            placeholder="https://"
            value={form.registrationUrl}
            onChange={update}
          />
        </label>
        <label className="admin-settings-field">
          <span>Event photo (JPG, PNG or WEBP, optional)</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
          />
        </label>
        <label className="admin-settings-field">
          <span>Popup poster (JPG, PNG or WEBP, optional)</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setPopupImage(event.target.files?.[0] || null)}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="showPopup"
            checked={form.showPopup}
            onChange={update}
          />{" "}
          Show as a popup when someone opens the site
        </label>
        <label>
          <input
            type="checkbox"
            name="isPublished"
            checked={form.isPublished}
            onChange={update}
          />{" "}
          Visible on the website
        </label>
        <div className="admin-row-actions">
          <button className="admin-button admin-button-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "Add event"}
          </button>
          {editingId && (
            <button
              className="admin-button admin-button-danger"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loaded && events.length === 0 && (
              <tr>
                <td colSpan={5} className="admin-empty">No events yet.</td>
              </tr>
            )}
            {events.map((item) => (
              <tr key={item._id}>
                <td><strong>{item.title}</strong></td>
                <td>{item.category}</td>
                <td>{formatDate(item.eventDate)}</td>
                <td>
                  <span className={`admin-badge ${item.isPublished ? "badge-approved" : "badge-pending"}`}>
                    {item.isPublished ? "visible" : "hidden"}
                    {item.showPopup ? " · popup" : ""}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button type="button" className="admin-link-button" onClick={() => edit(item)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="admin-link-button admin-link-danger"
                      disabled={busyId === item._id}
                      onClick={() => remove(item)}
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

export default AdminEvents;
