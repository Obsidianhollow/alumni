
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../css/EventsPage.css";
import { presentEvent } from "../events/presentEvent.js";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

// =========================================
// ARROW ICON
// =========================================

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

// =========================================
// EVENTS PAGE COMPONENT
// =========================================

function EventsPage() {
  const [eventHistory, setEventHistory] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/events`)
      .then((response) => response.json())
      .then((result) =>
        setEventHistory(result.success ? result.data.map(presentEvent) : [])
      )
      .catch(() => setEventHistory([]));
  }, []);

  return (
    <div className="events-page">

      {/* PAGE INTRO */}
      <section className="events-page-hero">
        <div className="events-page-hero-inner">

          <span className="events-page-eyebrow">
            <span className="events-page-dot"></span>
            OUR JOURNEY • OUR MEMORIES
          </span>

          <h1>
            Moments That <span>Bring Us Together.</span>
          </h1>

          <p>
            Every reunion tells a story. Explore the gatherings,
            memories and connections that continue to bring our
            alumni community together.
          </p>

          <div className="events-page-hero-bottom">
            <span>ALUMNI ASSOCIATION</span>
            <span className="events-page-hero-line"></span>
            <span>EVENT ARCHIVE</span>
          </div>

        </div>
      </section>

      {/* EVENT HISTORY */}
      <section className="events-history">

        {eventHistory.map((event, index) => (
          <article
            className={`events-history-row ${
              index % 2 !== 0 ? "image-right" : "image-left"
            }`}
            key={event.id}
          >

            {/* EVENT IMAGE */}
            <div className="events-history-image-column">
              <div className="events-history-image">

                <img
                  src={event.image}
                  alt={event.title}
                  loading={index === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement.classList.add(
                      "image-unavailable"
                    );
                  }}
                />

                <div className="events-image-overlay"></div>

                <div className="events-image-top">
                  <span>RETRACE</span>
                  <span>{event.year}</span>
                </div>

                <div className="events-image-heading">
                  <span>{event.category}</span>
                  <h2>{event.imageHeading}</h2>
                </div>

                <span className="events-image-number">
                  {event.number}
                </span>

              </div>
            </div>

            {/* EVENT DETAILS */}
            <div className="events-history-content">

              <div className="events-history-topline">

                <span className="events-history-index">
                  EVENT {event.number}
                </span>

                <span
                  className={`events-history-status ${
                    event.status === "UPCOMING EVENT"
                      ? "upcoming"
                      : ""
                  }`}
                >
                  {event.status}
                </span>

              </div>

              {/* DATE */}
              <div className="events-history-date">
                <span>{event.monthLong}</span>
                <strong>{event.day}</strong>
                <span>{event.year}</span>
              </div>

              {/* TITLE */}
              <h2>{event.title}</h2>

              {/* DESCRIPTION */}
              <p className="events-history-description">
                {event.description}
              </p>

              <div className="events-history-divider"></div>

              {/* TIME AND VENUE */}
              <div className="events-history-meta">

                <div className="events-history-meta-item">
                  <span className="events-meta-label">
                    TIME
                  </span>

                  <span className="events-meta-value">
                    {event.time}
                  </span>
                </div>

                <div className="events-history-meta-item">
                  <span className="events-meta-label">
                    VENUE
                  </span>

                  <span className="events-meta-value">
                    {event.venue}
                  </span>
                </div>

              </div>

              {event.registrationUrl && (
                <a
                  className="events-register-link"
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Register
                </a>
              )}

              <div className="events-history-bottom">
                <span>ASSEMBLY OF GOD CHURCH SCHOOL</span>
                <span>HALDIA</span>
              </div>

            </div>
          </article>
        ))}

      </section>

      {/* CLOSING SECTION */}
      <section className="events-page-closing">

        <span>THE STORY DOESN'T END HERE</span>

        <h2>
          Here's to the memories <span>yet to be made.</span>
        </h2>

        <p>
          Stay connected with your alumni community and be a part
          of the next chapter.
        </p>

        <Link to="/" className="events-back-home">
          <span>Back to Home</span>
          <ArrowIcon />
        </Link>

      </section>

    </div>
  );
}

// =========================================
// DEFAULT EXPORT
// =========================================

export default EventsPage;
