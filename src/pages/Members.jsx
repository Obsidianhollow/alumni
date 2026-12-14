import { useEffect, useMemo, useState } from "react";
import "../css/AlumniDirectory.css";
import "../css/Members.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [account, setAccount] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");

  const loadCards = async () => {
    const response = await fetch(`${API_BASE_URL}/api/membership/cards`);
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to load members.");
    }

    setMembers(result.data || []);
  };

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const [cards, me] = await Promise.all([
          fetch(`${API_BASE_URL}/api/membership/cards`),
          fetch(`${API_BASE_URL}/api/auth/me`, { credentials: "include" }),
        ]);

        const cardsBody = await cards.json().catch(() => ({}));

        if (!cards.ok || !cardsBody.success) {
          throw new Error(cardsBody.message || "Unable to load members.");
        }

        if (!ignore) setMembers(cardsBody.data || []);

        if (me.ok) {
          const meBody = await me.json().catch(() => ({}));
          if (!ignore) setAccount(meBody.data || null);
        }
      } catch (loadError) {
        if (!ignore) setError(loadError.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return members;

    return members.filter((member) =>
      [
        member.fullName,
        member.department,
        member.profession,
        member.organization,
        member.city,
        member.graduationYear ? String(member.graduationYear) : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [members, search]);

  const savePhoto = async (event) => {
    event.preventDefault();
    setPhotoMessage("");

    if (!photoFile) {
      setPhotoMessage("Choose a photo first.");
      return;
    }

    const body = new FormData();
    body.append("photo", photoFile);

    try {
      setUploading(true);

      const response = await fetch(`${API_BASE_URL}/api/auth/photo`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to upload your photo.");
      }

      setAccount((current) => ({ ...current, photo: result.data.photo }));
      setPhotoFile(null);
      setPhotoMessage("Photo saved. It appears on your card when your membership is active.");
      await loadCards();
    } catch (uploadError) {
      setPhotoMessage(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="directory-page">
      <section className="directory-hero">
        <div className="directory-hero-pattern" />
        <div className="directory-hero-content">
          <span className="directory-eyebrow">ALUMNI ASSOCIATION · AGCS HALDIA</span>
          <h1>
            Members.
            <br />
            <span>In person.</span>
          </h1>
          <p>
            Active members of the association, with the photo they chose
            for their card.
          </p>
        </div>
      </section>

      <section className="directory-section" id="member-cards">
        <div className="directory-heading">
          <div>
            <span className="directory-section-label">02 / THE CARDS</span>
            <h2>
              Faces of the
              <br />
              <span>association.</span>
            </h2>
          </div>
        </div>

        {account && (
          <form className="member-photo-bar" onSubmit={savePhoto}>
            {account.photo ? (
              <img src={account.photo} alt="" />
            ) : (
              <span className="member-photo-preview">{initials(account.fullName || "")}</span>
            )}
            <div>
              <strong>Your card photo</strong>
              <p>JPG, PNG, or WEBP, up to 5 MB. It is shown once your membership is active.</p>
              <label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    setPhotoFile(event.target.files?.[0] || null);
                    setPhotoMessage("");
                  }}
                />
              </label>
            </div>
            <button type="submit" disabled={uploading}>
              {uploading ? "Saving…" : "Save photo"}
            </button>
            {photoMessage && <p className="member-photo-message">{photoMessage}</p>}
          </form>
        )}

        <div className="directory-controls member-cards-controls">
          <div className="directory-search">
            <span className="directory-search-icon">⌕</span>
            <input
              type="search"
              value={search}
              placeholder="Search by name, batch, or profession"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="member-cards-status">Loading members…</p>
        ) : error ? (
          <p className="member-cards-status">{error}</p>
        ) : filtered.length > 0 ? (
          <div className="directory-grid">
            {filtered.map((member, index) => {
              const batch = member.graduationYear ? String(member.graduationYear) : "";

              return (
                <article className="directory-card" key={member.id}>
                  <div className="directory-card-image">
                    {member.photo ? (
                      <img src={member.photo} alt="" loading="lazy" />
                    ) : (
                      <span className="member-card-initials">{initials(member.fullName)}</span>
                    )}
                    <span className="directory-card-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {batch && (
                      <span className="directory-batch">BATCH '{batch.slice(-2)}</span>
                    )}
                    <div className="directory-image-overlay" />
                  </div>
                  <div className="directory-card-content">
                    <div className="directory-card-meta">
                      <span>{member.department || "Member"}</span>
                      <span>{batch}</span>
                    </div>
                    <h3>{member.fullName}</h3>
                    {member.profession && (
                      <p className="directory-profession">{member.profession}</p>
                    )}
                    {member.organization && (
                      <p className="directory-company">{member.organization}</p>
                    )}
                    {member.city && (
                      <div className="directory-card-footer">
                        <span className="directory-location">
                          <span>↗</span> {member.city}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="directory-empty">
            <h3>{search ? "No members found." : "No member cards yet."}</h3>
            <p>
              {search
                ? "Try another name, batch, or profession."
                : "Cards appear here after a membership is approved and active."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default Members;
