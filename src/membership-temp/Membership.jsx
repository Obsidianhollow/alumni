
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./membership.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

// =========================================
// INITIAL FORM DATA
// =========================================

const initialForm = {
  fullName: "",
  schoolName: "",
  passingYear: "",
  classStream: "",
  dob: "",
  gender: "",
  mobile: "",
  email: "",
  address: "",
  cityCountry: "",
  profession: "",
  organization: "",
  contributions: [],
  participate: "",
  communication: "",
  place: "",
  declarationDate: "",
  declaration: false,
};

const contributionOptions = [
  "Mentoring",
  "Career Guidance",
  "Placement Support",
  "Academic Support",
  "Events",
  "School Development",
  "Other",
];

// =========================================
// MEMBERSHIP COMPONENT
// =========================================

function Membership() {
  const [form, setForm] = useState(initialForm);
  const [otherContribution, setOtherContribution] = useState("");
  const [member, setMember] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [application, setApplication] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fee, setFee] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/membership/fee`)
      .then((response) => response.json())
      .then((result) => setFee(result.data?.amount ?? null))
      .catch(() => setFee(null));
  }, []);

  const feeLabel =
    fee === null ? "—" : `₹${Number(fee).toLocaleString("en-IN")}`;

  // =========================================
  // LOAD LOGGED-IN MEMBER AND EXISTING APPLICATION
  // =========================================

  useEffect(() => {
    const load = async () => {
      try {
        const meResponse = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: "include",
        });

        if (!meResponse.ok) {
          setMember(null);
          setApplication(null);
          return;
        }

        const { data: profile } = await meResponse.json();
        setMember(profile);
        setError("");
        setForm((previous) => ({
          ...previous,
          fullName: profile.fullName || "",
          email: profile.email || "",
          mobile: profile.phone || "",
          passingYear: profile.graduationYear || "",
        }));

        const appResponse = await fetch(
          `${API_BASE_URL}/api/membership/my-application`,
          { credentials: "include" }
        );

        if (appResponse.ok) {
          const { data } = await appResponse.json();
          setApplication(data);
        }
      } catch {
        setError("Unable to connect to the server. Please try again.");
      } finally {
        setAuthChecked(true);
      }
    };

    load();
    window.addEventListener("member-auth-changed", load);

    return () => window.removeEventListener("member-auth-changed", load);
  }, []);

  // =========================================
  // HANDLE INPUT CHANGES
  // =========================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // =========================================
  // HANDLE CONTRIBUTION OPTIONS
  // =========================================

  const handleContribution = (option) => {
    setForm((previous) => ({
      ...previous,
      contributions: previous.contributions.includes(option)
        ? previous.contributions.filter((item) => item !== option)
        : [...previous.contributions, option],
    }));
  };

  // =========================================
  // HANDLE FORM SUBMISSION
  // =========================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!member) {
      setError("Please log in before submitting your application.");
      return;
    }

    if (!form.declaration) {
      setError("Please accept the declaration before submitting.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_BASE_URL}/api/membership/applications`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          nameAtSchool: form.schoolName,
          passingYear: form.passingYear,
          classStream: form.classStream,
          dateOfBirth: form.dob,
          gender: form.gender,
          phone: form.mobile,
          address: form.address,
          cityCountry: form.cityCountry,
          profession: form.profession,
          organization: form.organization,
          contributions: form.contributions,
          otherContribution,
          participate: form.participate,
          communication: form.communication,
          declarationAccepted: form.declaration,
          declarationPlace: form.place,
          declarationDate: form.declarationDate,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        setError(result.message || "Submission failed. Please try again.");
        return;
      }

      setApplication(result.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================
  // SUCCESS / ALREADY APPLIED SCREEN
  // =========================================

  if (application) {
    const paymentStatus = application.payment?.paymentStatus || "not_started";
    const needsPayment =
      application.applicationStatus === "pending" &&
      ["not_started", "pending", "rejected", "failed"].includes(paymentStatus);

    return (
      <section className="membership-page">
        <div className="membership-success-card">

          <div className="membership-success-icon">
            ✓
          </div>

          <span className="membership-eyebrow">
            AGCS HALDIA ALUMNI ASSOCIATION
          </span>

          <h1>Application Submitted!</h1>

          <p>
            Your membership application has been received.
            Keep your reference number for future communication.
          </p>

          <div className="membership-success-info">
            <span>Application Reference</span>

            <strong>{application.applicationReference}</strong>

            <small>
              {needsPayment
                ? "Next step: pay the membership fee."
                : "Track your payment and approval on the status page."}
            </small>
          </div>

          <Link
            to={needsPayment ? "/membership/payment" : "/membership/status"}
            className="membership-primary-button"
          >
            {needsPayment ? "Proceed to Payment" : "Check Application Status"}
          </Link>

          {needsPayment && (
            <Link to="/membership/status" className="membership-back-link">
              Check Application Status
            </Link>
          )}

          <Link
            to="/"
            className="membership-back-link"
          >
            Return to Homepage
          </Link>

        </div>
      </section>
    );
  }

  // =========================================
  // MAIN REGISTRATION PAGE
  // =========================================

  return (
    <section className="membership-page">

      {/* =====================================
          PAGE INTRO / HERO
      ===================================== */}

      <div className="membership-hero">

        <div className="membership-hero-content">

          <span className="membership-eyebrow">
            ALUMNI ASSOCIATION OF AGCS HALDIA
          </span>

          <h1>
            Become a Part of
            <span> Our Legacy.</span>
          </h1>

          <p>
            Reconnect with your roots, strengthen lifelong
            relationships and contribute towards the future
            of our school community.
          </p>

          <div className="membership-hero-meta">
            <span>
              ALUMNI MEMBERSHIP REGISTRATION FORM
            </span>

            <span className="membership-meta-divider">
              /
            </span>

            <span>2026</span>
          </div>

        </div>

        {/* REGISTRATION FEE CARD */}

        <div className="membership-fee-card">

          <span>REGISTRATION FEE</span>

          <strong>{feeLabel}</strong>

          <small>For all applicants</small>

          <div className="fee-card-line" />

          <p>Pay right after submitting the form</p>

        </div>

      </div>

      {/* =====================================
          REGISTRATION FORM CONTAINER
      ===================================== */}

      <div className="membership-form-container">

        {/* FORM HEADING */}

        <div className="membership-form-heading">

          <div>

            <span className="membership-section-kicker">
              YOUR JOURNEY CONTINUES
            </span>

            <h2>Membership Registration</h2>

            <p>
              Please provide accurate information in all
              required fields.
            </p>

          </div>

          <div className="membership-form-number">
            <span>FORM</span>
            <strong>01 / 04</strong>
          </div>

        </div>

        {authChecked && !member && (
          <div className="membership-payment-note">
            <span className="membership-note-icon">!</span>
            <p>
              Please log in using the <strong>Login</strong> button
              at the top of the page before filling this form.
              Don't have an account? Use <strong>Sign up</strong>.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* =================================
              01 - PERSONAL INFORMATION
          ================================= */}

          <div className="membership-form-section">

            <div className="membership-section-heading">

              <span className="membership-section-number">
                01
              </span>

              <div>
                <h3>Personal Information</h3>
                <p>Tell us a little about yourself.</p>
              </div>

            </div>

            <div className="membership-grid">

              {/* FULL NAME */}

              <div className="membership-field">

                <label htmlFor="fullName">
                  Full Name <span>*</span>
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />

              </div>

              {/* NAME DURING SCHOOLING */}

              <div className="membership-field">

                <label htmlFor="schoolName">
                  Name at the Time of Schooling
                </label>

                <input
                  id="schoolName"
                  name="schoolName"
                  value={form.schoolName}
                  onChange={handleChange}
                  placeholder="If different from current name"
                />

              </div>

              {/* YEAR OF PASSING */}

              <div className="membership-field">

                <label htmlFor="passingYear">
                  Year of Passing / Batch <span>*</span>
                </label>

                <input
                  id="passingYear"
                  name="passingYear"
                  type="number"
                  min="1900"
                  max={new Date().getFullYear()}
                  value={form.passingYear}
                  onChange={handleChange}
                  placeholder="e.g. 2023"
                  required
                />

              </div>

              {/* CLASS / STREAM */}

              <div className="membership-field">

                <label htmlFor="classStream">
                  Class / Stream <span>*</span>
                </label>

                <input
                  id="classStream"
                  name="classStream"
                  value={form.classStream}
                  onChange={handleChange}
                  placeholder="Enter class or stream"
                  required
                />

              </div>

              {/* DATE OF BIRTH */}

              <div className="membership-field">

                <label htmlFor="dob">
                  Date of Birth <span>*</span>
                </label>

                <input
                  id="dob"
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={handleChange}
                  required
                />

              </div>

              {/* GENDER */}

              <div className="membership-field">

                <label>
                  Gender <span>*</span>
                </label>

                <div className="membership-radio-group">

                  {[
                    "Male",
                    "Female",
                    "Other / Prefer not to say",
                  ].map((option) => (

                    <label
                      key={option}
                      className="membership-choice"
                    >

                      <input
                        type="radio"
                        name="gender"
                        value={option}
                        checked={form.gender === option}
                        onChange={handleChange}
                        required
                      />

                      <span>{option}</span>

                    </label>

                  ))}

                </div>

              </div>

              {/* MOBILE NUMBER */}

              <div className="membership-field">

                <label htmlFor="mobile">
                  Mobile Number <span>*</span>
                </label>

                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="Enter mobile number"
                  autoComplete="tel"
                  required
                />

              </div>

              {/* EMAIL */}

              <div className="membership-field">

                <label htmlFor="email">
                  Email ID <span>*</span>
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  placeholder="Log in to fill your email"
                  autoComplete="email"
                  readOnly
                  required
                />

              </div>

              {/* CURRENT ADDRESS */}

              <div className="membership-field membership-field-full">

                <label htmlFor="address">
                  Current Address <span>*</span>
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your complete current address"
                  rows="3"
                  autoComplete="street-address"
                  required
                />

              </div>

              {/* CITY / COUNTRY */}

              <div className="membership-field">

                <label htmlFor="cityCountry">
                  Present City / Country <span>*</span>
                </label>

                <input
                  id="cityCountry"
                  name="cityCountry"
                  value={form.cityCountry}
                  onChange={handleChange}
                  placeholder="e.g. Kolkata, India"
                  required
                />

              </div>

              {/* PROFESSION */}

              <div className="membership-field">

                <label htmlFor="profession">
                  Current Profession / Designation
                </label>

                <input
                  id="profession"
                  name="profession"
                  value={form.profession}
                  onChange={handleChange}
                  placeholder="Your current profession"
                />

              </div>

              {/* ORGANIZATION */}

              <div className="membership-field membership-field-full">

                <label htmlFor="organization">
                  Organization / Institution
                </label>

                <input
                  id="organization"
                  name="organization"
                  value={form.organization}
                  onChange={handleChange}
                  placeholder="Enter organization or institution"
                />

              </div>

            </div>

          </div>

          {/* =================================
              02 - ALUMNI ENGAGEMENT
          ================================= */}

          <div className="membership-form-section">

            <div className="membership-section-heading">

              <span className="membership-section-number">
                02
              </span>

              <div>
                <h3>Alumni Engagement</h3>

                <p>
                  Share how you would like to contribute
                  to our alumni community.
                </p>
              </div>

            </div>

            {/* CONTRIBUTION AREAS */}

            <div className="membership-field">

              <label>
                Area(s) in which you would like to contribute
              </label>

              <div className="membership-checkbox-grid">

                {contributionOptions.map((option) => (

                  <label
                    key={option}
                    className={`membership-check-card ${
                      form.contributions.includes(option)
                        ? "selected"
                        : ""
                    }`}
                  >

                    <input
                      type="checkbox"
                      checked={form.contributions.includes(option)}
                      onChange={() => handleContribution(option)}
                    />

                    <span className="membership-custom-check">
                      ✓
                    </span>

                    <span>{option}</span>

                  </label>

                ))}

              </div>

              {/* OTHER CONTRIBUTION */}

              {form.contributions.includes("Other") && (

                <input
                  className="membership-other-input"
                  value={otherContribution}
                  onChange={(event) =>
                    setOtherContribution(event.target.value)
                  }
                  placeholder="Please specify other contribution area"
                  aria-label="Other contribution area"
                />

              )}

            </div>

            <div className="membership-grid membership-engagement-grid">

              {/* PARTICIPATION */}

              <div className="membership-field">

                <label>
                  Would you like to participate in Alumni
                  Association activities? <span>*</span>
                </label>

                <div className="membership-radio-group">

                  {["Yes", "No"].map((option) => (

                    <label
                      key={option}
                      className="membership-choice"
                    >

                      <input
                        type="radio"
                        name="participate"
                        value={option}
                        checked={form.participate === option}
                        onChange={handleChange}
                        required
                      />

                      <span>{option}</span>

                    </label>

                  ))}

                </div>

              </div>

              {/* COMMUNICATION */}

              <div className="membership-field">

                <label>
                  Preferred Mode of Communication <span>*</span>
                </label>

                <div className="membership-radio-group">

                  {["WhatsApp", "Email", "Phone"].map((option) => (

                    <label
                      key={option}
                      className="membership-choice"
                    >

                      <input
                        type="radio"
                        name="communication"
                        value={option}
                        checked={form.communication === option}
                        onChange={handleChange}
                        required
                      />

                      <span>{option}</span>

                    </label>

                  ))}

                </div>

              </div>

            </div>

          </div>

          {/* =================================
              03 - MEMBERSHIP FEE
          ================================= */}

          <div className="membership-form-section">

            <div className="membership-section-heading">

              <span className="membership-section-number">
                03
              </span>

              <div>
                <h3>Membership Fee</h3>
                <p>Registration fee and payment information.</p>
              </div>

            </div>

            <div className="membership-payment-summary">

              <div>
                <span>Membership Registration Fee</span>
                <small>One-time lifetime membership fee</small>
              </div>

              <strong>{feeLabel}/-</strong>

            </div>

            <div className="membership-payment-note">

              <span className="membership-note-icon">
                i
              </span>

              <p>
                After submitting this form you will be taken to
                the payment page. Once your payment is verified,
                the Alumni Association reviews your application
                and activates your membership.
              </p>

            </div>

          </div>

          {/* =================================
              04 - DECLARATION
          ================================= */}

          <div className="membership-form-section">

            <div className="membership-section-heading">

              <span className="membership-section-number">
                04
              </span>

              <div>
                <h3>Declaration</h3>
                <p>Please read and accept the declaration.</p>
              </div>

            </div>

            {/* DECLARATION TEXT */}

            <div className="membership-declaration">

              I hereby declare that the information provided
              in this registration form is true and correct
              to the best of my knowledge. I agree to abide
              by the rules, objectives and guidelines of the
              AGCS Haldia Alumni Association. I consent to the
              use of the information provided above for
              official alumni communication and
              association-related activities.

            </div>

            {/* DECLARATION ACCEPTANCE */}

            <label className="membership-declaration-check">

              <input
                type="checkbox"
                name="declaration"
                checked={form.declaration}
                onChange={handleChange}
                required
              />

              <span>
                I have read and agree to the above declaration.
                <strong> *</strong>
              </span>

            </label>

            {/* PLACE, DATE AND SIGNATURE */}

            <div className="membership-grid membership-signature-grid">

              {/* PLACE */}

              <div className="membership-field">

                <label htmlFor="place">
                  Place <span>*</span>
                </label>

                <input
                  id="place"
                  name="place"
                  value={form.place}
                  onChange={handleChange}
                  placeholder="Enter place"
                  required
                />

              </div>

              {/* DECLARATION DATE */}

              <div className="membership-field">

                <label htmlFor="declarationDate">
                  Date <span>*</span>
                </label>

                <input
                  id="declarationDate"
                  name="declarationDate"
                  type="date"
                  value={form.declarationDate}
                  onChange={handleChange}
                  required
                />

              </div>

              {/* APPLICANT SIGNATURE */}

              <div className="membership-field membership-field-full">

                <label htmlFor="applicantSignature">
                  Applicant Signature
                </label>

                <input
                  id="applicantSignature"
                  value={form.fullName}
                  readOnly
                  placeholder="Your full name will represent your typed signature"
                  aria-label="Applicant typed signature"
                />

                <small>
                  Your typed name will be used as the applicant
                  signature in this online form.
                </small>

              </div>

            </div>

          </div>

          {/* =================================
              SUBMIT APPLICATION
          ================================= */}

          <div className="membership-submit-area">

            <p>
              Fields marked with <strong>*</strong> are required.
            </p>

            {error && (
              <div className="membership-payment-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="membership-primary-button"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : <>Submit Application <span>↗</span></>}
            </button>

            <small>
              You will be taken to the payment step next.
            </small>

          </div>

        </form>

      </div>

    </section>
  );
}

export default Membership;
