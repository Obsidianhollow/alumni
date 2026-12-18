import { useEffect, useState } from "react";
import "../css/EventPopup.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

function EventPopup() {
  const [event, setEvent] = useState(null);

  const close = () => {
    setEvent(null);
  };

  useEffect(() => {
    let ignore = false;

    fetch(`${API_BASE_URL}/api/events`)
      .then((response) => response.json())
      .then((result) => {
        const popup = (result.data || []).find((item) => item.showPopup);
        if (!popup || ignore) return;
        setEvent(popup);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!event) return undefined;

    const onKey = (keyEvent) => {
      if (keyEvent.key === "Escape") close();
    };

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [event]);

  if (!event) return null;

  const poster = event.popupImage?.url || "";

  return (
    <div className="event-popup-overlay" onClick={close}>
      <div
        className="event-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-popup-title"
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <button type="button" className="event-popup-close" onClick={close}>
          Close
        </button>
        <div className="event-popup-scroll">
          {poster && <img src={poster} alt="" />}
        </div>
        <div className="event-popup-bar">
          <div>
            <h2 id="event-popup-title">{event.title}</h2>
            <p>
              {event.time || "4 PM onwards"} · {event.venue || "AGCS Haldia"}
            </p>
          </div>
          {event.registrationUrl && (
            <a href={event.registrationUrl} target="_blank" rel="noreferrer">
              Register
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventPopup;
