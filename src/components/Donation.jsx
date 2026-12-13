
import { Link } from "react-router-dom";
import "../css/Donation.css";

// Decorative only. Not a payment code, so it cannot be scanned.
const FAKE_QR_CELLS = (() => {
  const size = 25;
  const cells = [];

  const finder = (row, col, startRow, startCol) => {
    const r = row - startRow;
    const c = col - startCol;
    if (r < 0 || r > 6 || c < 0 || c > 6) return false;
    return (
      r === 0 ||
      r === 6 ||
      c === 0 ||
      c === 6 ||
      (r >= 2 && r <= 4 && c >= 2 && c <= 4)
    );
  };

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const filled =
        finder(row, col, 0, 0) ||
        finder(row, col, 0, size - 7) ||
        finder(row, col, size - 7, 0) ||
        ((row * 17 + col * 13 + row * col * 7) % 11) < 5;

      if (filled) cells.push(`${col},${row}`);
    }
  }

  return cells;
})();

function Donation() {
  return (
    <section className="donation-section" id="donation">
      <div className="donation-container">

        {/* SECTION HEADING */}
        <div className="donation-heading">
          <span className="donation-eyebrow">
            SUPPORT OUR SCHOOL
          </span>

          <h2 className="donation-title">
  Give Back.{" "}
  <span style={{ color: "#B31F35" }}>
    Make a Difference.
  </span>
</h2>

          <p>
            Your contribution helps us preserve our school's legacy
            and support the alumni community for generations to come.
          </p>
        </div>

        {/* DONATION CONTENT */}
        <div className="donation-content">

          {/* BANK DETAILS */}
          <div className="donation-bank-card">

            <div className="donation-card-heading">
              <div className="donation-icon">
                <i className="fas fa-university"></i>
              </div>

              <div>
                <span>DONATION THROUGH BANK</span>
                <h3>Bank Account Details</h3>
              </div>
            </div>

            <div className="donation-account-name">
              ALUMNI ASSOCIATION OF ASSEMBLY OF GOD CHURCH
            </div>

            <div className="donation-detail-list">

              <div className="donation-detail">
                <span>Bank Name</span>
                <strong>Canara Bank</strong>
              </div>

              <div className="donation-detail">
                <span>Branch</span>
                <strong>
                  Tripathi Complex, Sukanta Nagar, City Centre
                </strong>
              </div>

              <div className="donation-detail">
                <span>Account Number</span>
                <strong>110025358373</strong>
              </div>

              <div className="donation-detail">
                <span>IFSC Code</span>
                <strong>CNRB0002938</strong>
              </div>

              <div className="donation-detail">
                <span>MICR Code</span>
                <strong>721015002</strong>
              </div>

            </div>

            <div className="donation-bank-footer">
              Please verify the account details before making a donation.
            </div>
          </div>

          {/* QR CODE */}
          <div className="donation-qr-card">

            <div className="donation-qr-heading">
              <span>QUICK & EASY</span>

              <h3>Scan & Donate</h3>

              <p>
                Use the button to donate with UPI and choose your amount.
              </p>
            </div>

            <div className="donation-scan">
              <svg
                className="donation-fake-qr"
                viewBox="0 0 25 25"
                aria-hidden="true"
              >
                {FAKE_QR_CELLS.map((cell) => {
                  const [col, row] = cell.split(",");
                  return <rect key={cell} x={col} y={row} width="1" height="1" />;
                })}
              </svg>

              <Link to="/donate" className="donation-upi-link">
                Click here to donate
              </Link>
            </div>

          </div>
        </div>

        {/* IMPORTANT NOTICE */}
        <div className="donation-notice">

          <div className="donation-notice-icon">
            <i className="fas fa-exclamation-circle"></i>
          </div>

          <div>
            <h4>Important Notice</h4>

            <p>
              This bank account and the UPI donation page are strictly
              for donations to the Alumni Association. Payments made
              for any other purpose will not be accepted. The school
              will not be responsible for such payments.
            </p>
          </div>

        </div>

        {/* CONTACT */}
        <div className="donation-contact">
          <span>Need assistance regarding donations?</span>

          <a href="mailto:agalumni.hld@agschools.edu.in">
            agalumni.hld@agschools.edu.in
          </a>
        </div>

      </div>
    </section>
  );
}

export default Donation;
