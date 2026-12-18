
import React, { useMemo, useState } from "react";
import "../css/AlumniAchivment.css";

// ==========================================
// VERIFIED ALUMNI CAREER MILESTONES
// Source: Alumni directory photographs
// ==========================================

const achievements = [
  {
    id: 1,
    name: "Nidhi Sinha",
    batch: "ICSE 1995",
    category: "Leadership",
    title: "Vice President at ICICI Bank",
    description:
      "Serving as Vice President at ICICI Bank, contributing to the banking and financial services sector.",
    organisation: "ICICI Bank",
  },
  {
    id: 2,
    name: "Navin Jain",
    batch: "ICSE 1995",
    category: "Entrepreneurship",
    title: "Managing Director",
    description:
      "Leading JAINEX INDIA as its Managing Director.",
    organisation: "JAINEX INDIA",
  },
  {
    id: 3,
    name: "Ayush Sharma",
    batch: "ICSE 1997",
    category: "Leadership",
    title: "General Manager at Jockey",
    description:
      "Serving as General Manager at Jockey.",
    organisation: "Jockey",
  },
  {
    id: 4,
    name: "Soumik Dutta",
    batch: "ICSE 1997",
    category: "Leadership",
    title: "Vice President at Yes Bank",
    description:
      "Holding a senior leadership position as Vice President at Yes Bank.",
    organisation: "Yes Bank",
  },
  {
    id: 5,
    name: "Shirsendu Roy",
    batch: "ICSE 2002",
    category: "Technology",
    title: "Project Manager",
    description:
      "Working as a Project Manager at HCL Technologies.",
    organisation: "HCL Technologies",
  },
  {
    id: 6,
    name: "Aritra Sengupta",
    batch: "ICSE 2003",
    category: "Research & Education",
    title: "IIT Kharagpur Graduate and Georgia Tech PhD",
    description:
      "Completed BTech at IIT Kharagpur and PhD in Chemical Engineering at the Georgia Institute of Technology, USA. Listed as a Software Developer.",
    organisation: "IIT Kharagpur · Georgia Tech",
  },
  {
    id: 7,
    name: "Santanu Maity",
    batch: "ISC 2003",
    category: "Research & Education",
    title: "Professor at Haldia Institute of Technology",
    description:
      "Serving as a Professor at Haldia Institute of Technology.",
    organisation: "Haldia Institute of Technology",
  },
  {
    id: 8,
    name: "Rohan Chatterjee",
    batch: "ISC 2003",
    category: "Public Service",
    title: "Serving in the Indian Army",
    description:
      "Pursuing a career in national service with the Indian Army.",
    organisation: "Indian Army",
  },
  {
    id: 9,
    name: "Kunal Prakas Mishra",
    batch: "ISC 2004",
    category: "Technology",
    title: "Project Manager at Microsoft",
    description:
      "Working as a Project Manager at Microsoft in Vancouver, Canada.",
    organisation: "Microsoft · Vancouver",
  },
  {
    id: 10,
    name: "Abhishek Jena",
    batch: "ISC 2004",
    category: "Engineering",
    title: "Chief Engineer",
    description:
      "Serving as a Chief Engineer in the engineering sector.",
    organisation: "Engineering",
  },
  {
    id: 11,
    name: "Dr. Sayan Chakraborty",
    batch: "ISC 2005",
    category: "Healthcare",
    title: "AIIMS New Delhi Medical Graduate",
    description:
      "MBBS graduate from AIIMS New Delhi with super-specialisation in Infectious Diseases.",
    organisation: "AIIMS New Delhi",
  },
  {
    id: 12,
    name: "Dr. Amit Kumar Mukherjee",
    batch: "ISC 2007",
    category: "Healthcare",
    title: "Consultant Anaesthesiologist",
    description:
      "Holds MBBS, MD and DNB qualifications and works as a consultant freelance anaesthesiologist.",
    organisation: "Medical & Healthcare",
  },
  {
    id: 13,
    name: "Sanhita Kanjilal",
    batch: "ISC 2007",
    category: "Corporate",
    title: "Manager at Accenture",
    description:
      "Working as a Manager at Accenture.",
    organisation: "Accenture",
  },
  {
    id: 14,
    name: "Debanjana Mukherjee",
    batch: "ICSE 2008",
    category: "Leadership",
    title: "Manager at GAIL India",
    description:
      "Working as Manager (Instrumentation) at GAIL India Limited and pursuing an MBA at IIMA, as recorded in the directory.",
    organisation: "GAIL India · IIMA",
  },
  {
    id: 15,
    name: "Shreyashi Jana",
    batch: "ISC 2009",
    category: "Research & Education",
    title: "Assistant Professor",
    description:
      "Serving as an Assistant Professor at Haldia Law College.",
    organisation: "Haldia Law College",
  },
  {
    id: 16,
    name: "Dr. Debasmita De",
    batch: "ICSE 2010",
    category: "Research & Education",
    title: "Research Assistant",
    description:
      "Working as a Research Assistant at Vanderbilt University Medical Center.",
    organisation: "Vanderbilt University Medical Center",
  },
  {
    id: 17,
    name: "Ritwik Mandal",
    batch: "ISC 2010",
    category: "Technology",
    title: "Service Management Lead",
    description:
      "Working as Service Management Lead at Accenture, Bangalore.",
    organisation: "Accenture",
  },
  {
    id: 18,
    name: "Vivek Kumar Tiwari",
    batch: "ISC 2014",
    category: "Finance",
    title: "Chartered Accountant",
    description:
      "A Chartered Accountant handling portfolios in Investment Banking and Equity Market.",
    organisation: "Finance & Investment Banking",
  },
  {
    id: 19,
    name: "Dhruba Mukherjee",
    batch: "ISC 2014",
    category: "Engineering",
    title: "Planner at JM Baxi",
    description:
      "BTech graduate from Haldia Institute of Technology, currently working as a Planner in Planning and Operations at JM Baxi, Haldia.",
    organisation: "JM Baxi",
  },
  {
    id: 20,
    name: "Dr. Mauk Ali",
    batch: "2014",
    category: "Healthcare",
    title: "Dental Graduate and Professional",
    description:
      "Holds BDS from WBUHS and FAAD qualification from Germany; MIDA is also listed in the directory.",
    organisation: "WBUHS · Germany",
  },
  {
    id: 21,
    name: "Deepsikha Tiary",
    batch: "ISC 2016",
    category: "Media & Content",
    title: "Content Editor and Strategist",
    description:
      "Working full-time as a Content Editor and Strategist at Simplisolve.",
    organisation: "Simplisolve",
  },
  {
    id: 22,
    name: "Payel Kar",
    batch: "ISC 2016",
    category: "Media & Content",
    title: "Freelance Web Content Writer",
    description:
      "Building a professional career as a full-time freelance web content writer.",
    organisation: "Freelance",
  },
  {
    id: 23,
    name: "Hari Vignesh Guruviah",
    batch: "ISC 2017",
    category: "Engineering",
    title: "Automotive Engineering Graduate",
    description:
      "Completed BTech in Mechanical Engineering and MSc in Automotive Engineering with Electric Vehicle specialisation at Oxford Brookes University, UK.",
    organisation: "Oxford Brookes University",
  },
  {
    id: 24,
    name: "Pritam Maji",
    batch: "ISC 2017",
    category: "Technology",
    title: "Software Engineer at TCS",
    description:
      "Working as a Software Engineer at Tata Consultancy Services.",
    organisation: "TCS",
  },
  {
    id: 25,
    name: "Ritesh Kumar",
    batch: "ISC 2017",
    category: "Technology",
    title: "Software Engineer at TCS",
    description:
      "Working as a Software Engineer at Tata Consultancy Services.",
    organisation: "TCS",
  },
  {
    id: 26,
    name: "Anouska Nandan",
    batch: "ICSE 2017",
    category: "Corporate",
    title: "Professional at Deloitte USI",
    description:
      "Currently working at Deloitte USI, Hyderabad.",
    organisation: "Deloitte USI",
  },
  {
    id: 27,
    name: "Dr. Anurag Singh",
    batch: "ISC 2018",
    category: "Healthcare",
    title: "Medical Graduate",
    description:
      "MBBS graduate associated with MJN Medical College and Hospital.",
    organisation: "MJN Medical College & Hospital",
  },
  {
    id: 28,
    name: "Adarsh Bothra",
    batch: "ICSE 2018",
    category: "Finance",
    title: "Chartered Accountant",
    description:
      "Listed as a Chartered Accountant in the alumni directory.",
    organisation: "Chartered Accountancy",
  },
  {
    id: 29,
    name: "Sanket Pattnaik",
    batch: "ICSE 2018",
    category: "Corporate",
    title: "Product Analyst",
    description:
      "Working in Product Analysis at MO ENERGY.",
    organisation: "MO ENERGY",
  },
  {
    id: 30,
    name: "Pratik Mondal",
    batch: "ISC 2019",
    category: "Healthcare",
    title: "Medical Graduate",
    description:
      "Pursuing a medical career at Kolkata Medical College.",
    organisation: "Kolkata Medical College",
  },
  {
    id: 31,
    name: "Nidhi Jain",
    batch: "ISC 2019",
    category: "Healthcare",
    title: "Dental Graduate",
    description:
      "Listed with a Bachelor of Dental Surgery qualification.",
    organisation: "Dentistry",
  },
  {
    id: 32,
    name: "Aayush Ghosh",
    batch: "ISC 2020",
    category: "Technology",
    title: "Software Engineer at TCS",
    description:
      "Working as a Software Engineer at Tata Consultancy Services.",
    organisation: "TCS",
  },
  {
    id: 33,
    name: "Avi Kishore Singh",
    batch: "ISC 2020",
    category: "Technology",
    title: "Cloud Engineer",
    description:
      "Working as a Cloud Engineer at LTM.",
    organisation: "LTM",
  },
  {
    id: 34,
    name: "Priyanshu Kar",
    batch: "ISC 2020",
    category: "Engineering",
    title: "Executive Engineer at Yamaha",
    description:
      "Working as an Executive Engineer at Yamaha Motor Pvt. Ltd.",
    organisation: "Yamaha Motor",
  },
  {
    id: 35,
    name: "Piyush Mishra",
    batch: "ISC 2020",
    category: "Research & Education",
    title: "Pursuing MTech at IIT Kharagpur",
    description:
      "Continuing higher education by pursuing an MTech at IIT Kharagpur.",
    organisation: "IIT Kharagpur",
  },
  {
    id: 36,
    name: "Tahiti Manna",
    batch: "ISC 2020",
    category: "Research & Education",
    title: "Research Associate at IIT Madras",
    description:
      "Working as a Research Associate at SGBC, IIT Madras.",
    organisation: "IIT Madras",
  },
  {
    id: 37,
    name: "Sitikantha Bose",
    batch: "ISC 2020",
    category: "Healthcare",
    title: "Pursuing MBBS",
    description:
      "Currently pursuing MBBS at BSMC, West Bengal.",
    organisation: "BSMC, West Bengal",
  },
  {
    id: 38,
    name: "Vrinda Basu",
    batch: "ISC 2020",
    category: "Research & Education",
    title: "MBA Candidate at XLRI",
    description:
      "Currently pursuing an MBA from XLRI.",
    organisation: "XLRI",
  },
  {
    id: 39,
    name: "Lubna Khandakar",
    batch: "ISC 2020",
    category: "Design",
    title: "Design Education",
    description:
      "Pursuing design education at a B.Des college / NIFT, as listed in the directory.",
    organisation: "Design · NIFT",
  },
  {
    id: 40,
    name: "JayShree Jain",
    batch: "ISC 2022",
    category: "Technology",
    title: "Computer Science Graduate",
    description:
      "Listed as pursuing BTech in Computer Science.",
    organisation: "Computer Science",
  },
  {
    id: 41,
    name: "Tanay Saha",
    batch: "ISC 2023",
    category: "Entrepreneurship",
    title: "Entrepreneur",
    description:
      "Building an entrepreneurial career and pursuing new opportunities.",
    organisation: "Entrepreneurship",
  },
];

// ==========================================
// HELPERS
// ==========================================

const categories = [
  "All",
  ...new Set(achievements.map((item) => item.category)),
];

const getBatchYear = (batch) => {
  const match = batch.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : Infinity;
};

const sortedAchievements = [...achievements].sort(
  (a, b) =>
    getBatchYear(a.batch) - getBatchYear(b.batch) ||
    a.name.localeCompare(b.name)
);

// ==========================================
// COMPONENT
// ==========================================

function AlumniAchievements() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredAchievements = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedAchievements.filter((item) => {
      const matchesCategory =
        activeCategory === "All" ||
        item.category === activeCategory;

      const matchesSearch = [
        item.name,
        item.batch,
        item.title,
        item.description,
        item.organisation,
        item.category,
      ].some((value) => value.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const resetFilters = () => {
    setActiveCategory("All");
    setSearch("");
  };

  const uniqueBatches = new Set(
    achievements.map((item) => getBatchYear(item.batch))
      .filter(Number.isFinite)
  ).size;

  return (
    <main className="achievements-page">

      {/* HERO */}
      <section className="achievements-hero">
        <div className="achievements-hero-pattern" />

        <div className="achievements-hero-content">
          <span className="achievements-eyebrow">
            ALUMNI ASSOCIATION · AGCS HALDIA
          </span>

          <h1>
            Beyond the
            <br />
            <span>classroom.</span>
          </h1>

          <p>
            Celebrating the accomplishments, professional
            milestones and journeys of our alumni who continue
            to make a difference across the world.
          </p>

          <a href="#achievement-list" className="achievements-hero-link">
            EXPLORE THE MILESTONES <span>↓</span>
          </a>
        </div>

        <div className="achievements-hero-art" aria-hidden="true">
          <div className="achievements-hero-ring achievements-ring-one" />
          <div className="achievements-hero-ring achievements-ring-two" />
          <span className="achievements-hero-number">01</span>
          <span className="achievements-hero-art-label">
            A LEGACY OF EXCELLENCE
          </span>
        </div>

        <div className="achievements-hero-bottom">
          <span>ASSEMBLY OF GOD CHURCH SCHOOL</span>
          <span>HALDIA · ALUMNI ASSOCIATION</span>
        </div>
      </section>

      {/* INTRO */}
      <section className="achievements-intro">
        <div className="achievements-intro-label">
          <span>01 / OUR LEGACY</span>
          <div />
        </div>

        <div className="achievements-intro-content">
          <h2>
            Excellence that
            <br />
            <span>inspires generations.</span>
          </h2>

          <p>
            From healthcare and engineering to business,
            technology, research and public service, our
            alumni have built meaningful professional journeys.
            Their stories reflect the diverse paths that began
            at Assembly of God Church School, Haldia.
          </p>
        </div>
      </section>

      {/* DYNAMIC STATS */}
      <section className="achievement-stats">
        <div className="achievement-stats-container">

          {[
            {
              number: achievements.length,
              label: "Alumni Featured",
            },
            {
              number: categories.length - 1,
              label: "Professional Fields",
            },
            {
              number: uniqueBatches,
              label: "Recorded Batch Years",
            },
            {
              number: "1995–2023",
              label: "Batch Range",
            },
          ].map((stat, index) => (
            <div className="achievement-stat-item" key={stat.label}>
              <span className="achievement-stat-index">
                {String(index + 1).padStart(2, "0")}
              </span>

              <strong>{stat.number}</strong>
              <span className="achievement-stat-label">
                {stat.label}
              </span>
            </div>
          ))}

        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section
        className="achievements-list"
        id="achievement-list"
      >
        <div className="achievements-heading">
          <div>
            <span className="achievements-section-label">
              02 / ALUMNI MILESTONES
            </span>

            <h2>
              Recognising
              <br />
              <span>excellence.</span>
            </h2>
          </div>

          <p>
            Explore the professional journeys of our alumni
            across different industries and fields.
          </p>
        </div>

        {/* SEARCH */}
        <div className="achievement-controls">
          <input
            type="search"
            className="achievement-search"
            placeholder="Search alumni, organisation or achievement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search alumni achievements"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="achievement-clear"
            >
              Clear
            </button>
          )}
        </div>

        {/* CATEGORY FILTER */}
        <div className="achievement-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category
                  ? "achievement-filter active"
                  : "achievement-filter"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* RESULT COUNT */}
        <div className="achievement-result-count">
          DISPLAYING <strong>{filteredAchievements.length}</strong>
          {" "}OF <strong>{achievements.length}</strong> ALUMNI
        </div>

        {/* ACHIEVEMENT CARDS */}
        {filteredAchievements.length > 0 ? (
          <div className="achievement-grid">
            {filteredAchievements.map((achievement, index) => (
              <article
                className="achievement-card"
                key={achievement.id}
              >
                <div className="achievement-card-top">
                  <span className="achievement-year">
                    {achievement.batch}
                  </span>

                  <span className="achievement-category">
                    {achievement.category}
                  </span>
                </div>

                <div className="achievement-card-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="achievement-card-content">
                  <span className="achievement-card-line" />

                  <h3>{achievement.name}</h3>

                  <h4>{achievement.title}</h4>

                  <p>{achievement.description}</p>
                </div>

                <div className="achievement-card-bottom">
                  <span>{achievement.organisation}</span>
                  <span className="achievement-card-arrow">↗</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="achievement-empty">
            <h3>No alumni found.</h3>
            <p>
              Try another name, organisation or professional field.
            </p>

            <button type="button" onClick={resetFilters}>
              RESET FILTERS
            </button>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="achievements-cta">
        <div className="achievements-cta-decoration" aria-hidden="true">
          AGCS
        </div>

        <div className="achievements-cta-content">
          <span className="achievements-cta-label">
            03 / BE PART OF THE STORY
          </span>

          <h2>
            Your achievement
            <br />
            <span>could be next.</span>
          </h2>

          <p>
            Have an achievement, milestone or professional
            accomplishment you'd like to share with the alumni
            community? We would love to hear your story.
          </p>

          <a
            className="achievements-cta-button"
            href="mailto:agalumni.hld@agschools.edu.in?subject=Sharing%20an%20Alumni%20Achievement"
          >
            SHARE YOUR ACHIEVEMENT <span>↗</span>
          </a>
        </div>

        <div className="achievements-cta-footer">
          <span>ALUMNI ASSOCIATION</span>
          <span>ASSEMBLY OF GOD CHURCH SCHOOL, HALDIA</span>
        </div>
      </section>
    </main>
  );
}

export default AlumniAchievements;
