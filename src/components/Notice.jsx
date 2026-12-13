import { useEffect, useState } from "react";
import "../css/Notice.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const Notice = () => {
  const [notices, setNotices] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/notices`)
      .then((response) => response.json())
      .then((result) => setNotices(result.success ? result.data : []))
      .catch(() => setNotices([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section className="notice-section" id="notices">
      <div className="notice-container">

        {/* Section Heading */}
        <header className="notice-header">
          <span className="notice-subtitle">STAY UPDATED</span>

          <h2 className="notice-title">
            Notice <span>Board.</span>
          </h2>

          <p className="notice-intro">
            Stay informed with the latest announcements,
            updates and important notices.
          </p>
        </header>

        {/* Published Notices */}
        <div className="notice-grid">
          {notices.length > 0 ? (
            notices.map((notice) => {
              const isPdf = notice.file.mimeType === "application/pdf";

              return (
                <article className="notice-card" key={notice._id}>

                  <div className="notice-image-wrapper">
                    {isPdf ? (
                      <div className="notice-pdf-preview">PDF</div>
                    ) : (
                      <img src={notice.file.url} alt={notice.title} />
                    )}
                  </div>

                  <div className="notice-card-content">
                    <h3>{notice.title}</h3>

                    <div className="notice-card-actions">
                      <a
                        href={notice.file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="notice-download-btn"
                      >
                        <span>↓</span> {isPdf ? "Open Notice" : "View Notice"}
                      </a>
                    </div>
                  </div>

                </article>
              );
            })
          ) : (
            loaded && (
              <div className="notice-empty">
                <div className="notice-empty-icon">📋</div>
                <h3>No Notices Available</h3>
                <p>New announcements will appear here.</p>
              </div>
            )
          )}
        </div>

      </div>
    </section>
  );
};

export default Notice;
