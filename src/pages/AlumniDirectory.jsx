
import React, { useMemo, useState } from "react";
import "../css/AlumniDirectory.css";

// =========================================
// ALUMNI DIRECTORY DATA
// =========================================

const alumniData = [
  { id: 1, name: "Nidhi Sinha", batch: "ICSE 1995", designation: "VP, ICICI Bank" },
  { id: 2, name: "Navin Jain", batch: "ICSE 1995", designation: "MD, JAINEX INDIA" },
  { id: 3, name: "R. P. Sing", batch: "ICSE 1997", designation: "Entrepreneur" },
  { id: 4, name: "Ayush Sharma", batch: "ICSE 1997", designation: "GM, Jockey" },
  { id: 5, name: "Soumik Dutta", batch: "ICSE 1997", designation: "Vice President, Yes Bank" },
  { id: 6, name: "Shirsendu Roy", batch: "ICSE 2002", designation: "Project Manager, HCL Tech." },
  { id: 7, name: "Rohit Tripathi", batch: "ISC 2003", designation: "Director – Program & Project Management, LTM Kolkata" },
  { id: 8, name: "Aritra Sengupta", batch: "ICSE 2003", designation: "BTech, IIT Kharagpur; PhD, Georgia Institute of Technology, USA; Software Developer" },
  { id: 9, name: "Santanu Maity", batch: "ISC 2003", designation: "Professor, Haldia Institute of Technology" },
  { id: 10, name: "Rohan Chatterjee", batch: "ISC 2003", designation: "Indian Army" },
  { id: 11, name: "Abhishek Jena", batch: "ISC 2004", designation: "Chief Engineer" },
  { id: 12, name: "Kunal Prakas Mishra", batch: "ISC 2004", designation: "Project Manager, Microsoft, Vancouver" },
  { id: 13, name: "Alok Kumar Singh", batch: "ISC 2004", designation: "Technical Manager, Capgemini Solutions, Canada" },
  { id: 14, name: "Manu Pandey", batch: "ISC 2004", designation: "Manager – Marketing and Sales, FR Chem Private Ltd." },
  { id: 15, name: "Dr. Sayan Chakraborty", batch: "ISC 2005", designation: "MBBS, AIIMS New Delhi; Super-specialization in Infectious Diseases" },
  { id: 16, name: "Dr. Amit Kumar Mukherjee", batch: "ISC 2007", designation: "MBBS, MD, DNB; Consultant Freelance Anesthesiologist" },
  { id: 17, name: "Sanhita Kanjilal", batch: "ISC 2007", designation: "Manager, Accenture" },
  { id: 18, name: "Debanjana Mukherjee", batch: "ICSE 2008", designation: "Manager (Instrumentation), GAIL India; MBA student at IIMA" },
  { id: 19, name: "Shreyashi Jana", batch: "ISC 2009", designation: "Assistant Professor, Haldia Law College" },
  { id: 20, name: "Deblina Debnath", batch: "ISC 2009", designation: "IT Professional, Bangalore" },
  { id: 21, name: "Priya Darshini", batch: "ISC 2005", designation: "Lawyer / Blogger" },
  { id: 22, name: "Dr. Debasmita De", batch: "ICSE 2010", designation: "Research Assistant, Vanderbilt University Medical Center" },
  { id: 23, name: "Ritwik Mandal", batch: "ISC 2010", designation: "Service Management Lead, Accenture, Bangalore" },
  { id: 24, name: "Saurav Samanta", batch: "ISC 2011", designation: "Entrepreneur" },
  { id: 25, name: "Dr. Shatadhru Chowdhury", batch: "ISC 2013", designation: "MBBS, JNM Hospital, Kalyani; Postgraduate Department of Anesthesiology and Critical Medicine" },
  { id: 26, name: "Vivek Kumar Tiwari", batch: "ISC 2014", designation: "Chartered Accountant; Investment Banking and Equity Market" },
  { id: 27, name: "Dhruba Mukherjee", batch: "ISC 2014", designation: "BTech, HIT; Planner (Planning & Operation), JM Baxi, Haldia" },
  { id: 28, name: "Payel Kar", batch: "ISC 2016", designation: "Full-time Freelance Web Content Writer" },
  { id: 29, name: "Deepsikha Tiary", batch: "ISC 2016", designation: "Content Editor and Strategist, Simplisolve" },
  { id: 30, name: "Mainak Mahapatra", batch: "ICSE 2016", designation: "MBBS; Internship at IPGME&R and PG Hospital; preparing for NEET PG" },
  { id: 31, name: "Pritam Maji", batch: "ISC 2017", designation: "Software Engineer, TCS" },
  { id: 32, name: "Ritesh Kumar", batch: "ISC 2017", designation: "Software Engineer, TCS" },
  { id: 33, name: "Anouska Nandan", batch: "ICSE 2017", designation: "Deloitte USI, Hyderabad" },
  { id: 34, name: "Hari Vignesh Guruviah", batch: "ISC 2017", designation: "BTech Mechanical Engineering; MSc Automotive Engineering with Electric Vehicle, Oxford Brookes University" },
  { id: 35, name: "Sanket Pattnaik", batch: "ICSE 2018", designation: "Product Analysis, MO ENERGY" },
  { id: 36, name: "Adarsh Bothra", batch: "ICSE 2018", designation: "Chartered Accountant" },
  { id: 37, name: "Dr. Anurag Singh", batch: "ISC 2018", designation: "MBBS, MJN Medical College & Hospital" },
  { id: 38, name: "Nidhi Jain", batch: "ISC 2019", designation: "BDS" },
  { id: 39, name: "Pratik Mondal", batch: "ISC 2019", designation: "MBBS, Kolkata Medical College" },
  { id: 40, name: "Anmol Nahar", batch: "ISC 2019", designation: "LLB, Amity University, Kolkata" },
  { id: 41, name: "Aayush Ghosh", batch: "ISC 2020", designation: "Software Engineer, TCS" },
  { id: 42, name: "Vrinda Basu", batch: "ISC 2020", designation: "Currently pursuing MBA from XLRI" },
  { id: 43, name: "Avi Kishore Singh", batch: "ISC 2020", designation: "Cloud Engineer, LTM" },
  { id: 44, name: "Priyanshu Kar", batch: "ISC 2020", designation: "Executive Engineer, Yamaha Motor Pvt. Ltd." },
  { id: 45, name: "Piyush Mishra", batch: "ISC 2020", designation: "Pursuing MTech from IIT Kharagpur" },
  { id: 46, name: "Tahiti Manna", batch: "ISC 2020", designation: "Research Associate, SGBC, IIT Madras" },
  { id: 47, name: "Sitikantha Bose", batch: "ISC 2020", designation: "Currently pursuing MBBS from BSMC, West Bengal" },
  { id: 48, name: "Sunidhi Chouhan", batch: "ICSE 2018", designation: "Senior Associate – People & HR, Elevate Campuses Private Limited, Jaipur" },
  { id: 49, name: "JayShree Jain", batch: "ISC 2022", designation: "BTech, Computer Science" },
  { id: 50, name: "Tanay Saha", batch: "ISC 2023", designation: "Entrepreneur" },

  // Additional alumni records
  { id: 51, name: "Dr. Mauk Ali", batch: "2014", designation: "BDS (WBUHS), FAAD (Germany), MIDA" },
  { id: 52, name: "Souvik Chatterjee", batch: "Not specified", designation: "Staff Engineer (IT), FANUC" },
  { id: 53, name: "Avik Chatterjee", batch: "Not specified", designation: "Deputy Manager, Haldia Energy Limited" },
  { id: 54, name: "Pratima Rani", batch: "ISC 2000", designation: "Coordinator, St. Alberts High School" },
  { id: 55, name: "Joy Das", batch: "ICSE 2000", designation: "IBM, Bangalore" },
  { id: 56, name: "Payel Panda Pandit", batch: "ISC 2001", designation: "Assistant Teacher, Bhavan's Haldia" },
  { id: 57, name: "Sayantan Pandit", batch: "ISC 2001", designation: "AVP, Wells Fargo" },
  { id: 58, name: "Sofia Pant", batch: "ISC 2005", designation: "Section Manager / 2nd VP, Northern Trust; Yoga and Wellness Coach" },
  { id: 59, name: "Souvik Dutta", batch: "ICSE 1997", designation: "Vice President, Yes Bank" },
  { id: 60, name: "Surya Narayan Singh", batch: "ISC 2006", designation: "Electrical Manager, Trident India Limited" },
  { id: 61, name: "Dr. Animesh Maity", batch: "Not specified", designation: "BDS, MDS (Orthodontics)" },
  { id: 62, name: "Sahir Siddique", batch: "Not specified", designation: "Proprietor, S. Service, Haldia" },
  { id: 63, name: "Dipanitan Kundu", batch: "Not specified", designation: "Completed Master's in Transport Planning; joining WSP Global, Noida" },
  { id: 64, name: "Saurav Mitra", batch: "ISC 2005", designation: "Senior Product Manager, ADP" },
  { id: 65, name: "Mrinal Kumar Mishra", batch: "ICSE 2005", designation: "Deputy Commissioner, Delhi West GST" },
  { id: 66, name: "Rohan Chatterjee", batch: "ISC 2003", designation: "Indian Army" },
  { id: 67, name: "Priya Darshini", batch: "ISC 2005", designation: "Lawyer / Blogger" },
  { id: 68, name: "Sanket Pattnaik", batch: "ICSE 2018", designation: "Product Analysis, MO ENERGY" },
  { id: 69, name: "Lubna Khandakar", batch: "ISC 2020", designation: "B.Des, College / NIFT" },
  { id: 70, name: "Manu Pandey", batch: "ISC 2004", designation: "Manager – Marketing and Sales, FR Chem Private Ltd." },
];

// =========================================
// HELPERS
// =========================================

const getBatchYear = (batch) => {
  const match = batch.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : Infinity;
};

const sortedAlumni = [...alumniData].sort((a, b) => {
  const yearDifference = getBatchYear(a.batch) - getBatchYear(b.batch);
  return yearDifference || a.name.localeCompare(b.name);
});

const batches = [
  "All Batches",
  ...new Set(
    sortedAlumni
      .map((alumni) => alumni.batch)
      .filter((batch) => batch !== "Not specified")
  ),
];

// =========================================
// ALUMNI DIRECTORY PAGE
// =========================================

function AlumniDirectory() {
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("All Batches");

  const filteredAlumni = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return sortedAlumni.filter((alumni) => {
      const matchesSearch =
        alumni.name.toLowerCase().includes(searchText) ||
        alumni.batch.toLowerCase().includes(searchText) ||
        alumni.designation.toLowerCase().includes(searchText);

      const matchesBatch =
        batch === "All Batches" || alumni.batch === batch;

      return matchesSearch && matchesBatch;
    });
  }, [search, batch]);

  const resetFilters = () => {
    setSearch("");
    setBatch("All Batches");
  };

  return (
    <main className="directory-page">

      {/* HERO */}
      <section className="directory-hero">
        <div className="directory-hero-pattern" />

        <div className="directory-hero-content">
          <span className="directory-eyebrow">
            ALUMNI ASSOCIATION · AGCS HALDIA
          </span>

          <h1>
            The people.
            <br />
            <span>The journeys.</span>
          </h1>

          <p>
            Every graduate carries a part of our story.
            Explore the network of people connected by one
            school, countless experiences and a shared legacy.
          </p>

          <a href="#alumni-list" className="directory-hero-link">
            EXPLORE THE DIRECTORY <span>↓</span>
          </a>
        </div>

        <div className="directory-hero-art" aria-hidden="true">
          <span className="directory-art-ring directory-art-ring-one" />
          <span className="directory-art-ring directory-art-ring-two" />
          <span className="directory-art-initials">AG</span>
          <span className="directory-art-caption">CONNECTED BY LEGACY</span>
        </div>

        <div className="directory-hero-bottom">
          <span>ASSEMBLY OF GOD CHURCH SCHOOL</span>
          <span>HALDIA · EST. 1970</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="directory-intro">
        <div className="directory-intro-label">
          <span>01 / THE NETWORK</span>
          <div />
        </div>

        <div className="directory-intro-content">
          <h2>
            One school.
            <br />
            <span>A lifetime of connections.</span>
          </h2>

          <p>
            From classrooms to careers, our alumni continue to
            make their mark across professions and places.
            This directory is a space to reconnect with familiar
            faces, discover new connections and celebrate the
            journeys that began at AGCS Haldia.
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="directory-stats">
        <div className="directory-stats-inner">

          <div className="directory-stat">
            <span className="directory-stat-number">01</span>
            <strong>{alumniData.length}</strong>
            <span>Listed Records</span>
          </div>

          <div className="directory-stat">
            <span className="directory-stat-number">02</span>
            <strong>1995–2023</strong>
            <span>Recorded Batch Range</span>
          </div>

          <div className="directory-stat">
            <span className="directory-stat-number">03</span>
            <strong>
              {
                new Set(
                  alumniData
                    .map((a) => getBatchYear(a.batch))
                    .filter(Number.isFinite)
                ).size
              }
            </strong>
            <span>Recorded Batch Years</span>
          </div>

          <div className="directory-stat">
            <span className="directory-stat-number">04</span>
            <strong>
              {
                alumniData.filter(
                  (a) => getBatchYear(a.batch) === Infinity
                ).length
              }
            </strong>
            <span>Batch Not Specified</span>
          </div>

        </div>
      </section>

      {/* DIRECTORY */}
      <section className="directory-section" id="alumni-list">

        <div className="directory-heading">
          <div>
            <span className="directory-section-label">
              02 / FIND YOUR PEOPLE
            </span>

            <h2>
              The alumni
              <br />
              <span>directory.</span>
            </h2>
          </div>

          <p>
            A familiar name, a shared batch or a professional
            journey — your next connection might be closer
            than you think.
          </p>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="directory-controls">

          <div className="directory-search">
            <span className="directory-search-icon">⌕</span>

            <input
              type="search"
              placeholder="Search name, designation or batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search alumni"
            />

            {search && (
              <button
                type="button"
                className="directory-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="directory-filter">
            <label htmlFor="batch-filter">PASS-OUT BATCH</label>

            <select
              id="batch-filter"
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
            >
              {batches.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* RESULT BAR */}
        <div className="directory-result-bar">
          <div>
            <span className="directory-result-dot" />
            <span>
              DISPLAYING <strong>{filteredAlumni.length}</strong> OF{" "}
              <strong>{alumniData.length}</strong> RECORDS
            </span>
          </div>

          <button
            type="button"
            className="directory-reset"
            onClick={resetFilters}
          >
            RESET FILTERS <span>↺</span>
          </button>
        </div>

        {/* ALUMNI CARDS */}
        {filteredAlumni.length > 0 ? (
          <div className="directory-grid">

            {filteredAlumni.map((alumni, index) => (
              <article className="directory-card" key={alumni.id}>

                <div className="directory-card-image">

                  {/* Same image for every alumni */}
                  <img
                    src="/Hero%20images/committee/00.png"
                    alt={alumni.name}
                    className="directory-alumni-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.nextElementSibling;
                      if (fallback) {
                        fallback.style.display = "flex";
                      }
                    }}
                  />

                  {/* Fallback initials if image is unavailable */}
                  <div
                    className="directory-placeholder"
                    style={{ display: "none" }}
                  >
                    {alumni.name
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                      .toUpperCase()}
                  </div>

                  <span className="directory-card-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="directory-batch">
                    {getBatchYear(alumni.batch) === Infinity
                      ? "BATCH N/A"
                      : `BATCH '${String(
                          getBatchYear(alumni.batch)
                        ).slice(-2)}`}
                  </span>

                  <div className="directory-image-overlay" />
                </div>

                <div className="directory-card-content">

                  <div className="directory-card-meta">
                    <span>AGCS ALUMNI</span>
                    <span>{alumni.batch}</span>
                  </div>

                  <h3>{alumni.name}</h3>

                  <p className="directory-profession">
                    {alumni.designation}
                  </p>

                  <div className="directory-card-footer">
                    <span className="directory-location">
                      ALUMNI ASSOCIATION
                    </span>

                    <span
                      className="directory-card-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </div>

                </div>
              </article>
            ))}

          </div>
        ) : (
          <div className="directory-empty">
            <span className="directory-empty-number">404</span>
            <h3>No alumni found.</h3>

            <p>
              We couldn't find a profile matching your search.
              Try another name or batch.
            </p>

            <button type="button" onClick={resetFilters}>
              CLEAR ALL FILTERS <span>↗</span>
            </button>
          </div>
        )}

      </section>

      {/* CTA */}
      <section className="directory-cta">
        <div className="directory-cta-decoration">AGCS</div>

        <div className="directory-cta-content">
          <span className="directory-cta-label">
            03 / YOUR STORY BELONGS HERE
          </span>

          <h2>
            Still part
            <br />
            <span>of the story?</span>
          </h2>

          <p>
            Help us keep the alumni network connected.
            Reach out to the association to update your
            professional details or share your journey.
          </p>

          <a
            href="mailto:agalumni.hld@agschools.edu.in?subject=Alumni%20Profile%20Update"
            className="directory-cta-button"
          >
            UPDATE YOUR PROFILE <span>↗</span>
          </a>
        </div>

        <div className="directory-cta-footer">
          <span>ALUMNI ASSOCIATION</span>
          <span>ASSEMBLY OF GOD CHURCH SCHOOL, HALDIA</span>
        </div>
      </section>

    </main>
  );
}

export default AlumniDirectory;
