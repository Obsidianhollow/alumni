
import { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

// =========================================
// PUBLIC WEBSITE COMPONENTS
// =========================================

import TopBarTemp from "./components/TopBarTemp.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

// =========================================
// HOME COMPONENTS
// =========================================

import Hero from "./components/Hero.jsx";
import Notice from "./components/Notice.jsx";
import Events from "./components/Events.jsx";
import Donation from "./components/Donation.jsx";
import Gallery from "./components/Gallery.jsx";

// =========================================
// PUBLIC PAGE COMPONENTS
// =========================================

import About from "./components/About.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import EventsPage from "./pages/EventPage.jsx";
import AlumniAchivment from "./pages/AlumniAchivment.jsx";
import AlumniDirectory from "./pages/AlumniDirectory.jsx";
import CoreCommitteeMembers from "./pages/CoreCommitteeMembers.jsx";
import FoundingMember from "./pages/FoundingMember.jsx";

// =========================================
// MEMBERSHIP COMPONENTS
// =========================================

import Donate from "./pages/Donate.jsx";
import Membership from "./membership-temp/Membership.jsx";
import MembershipStatus from "./membership-temp/MembershipStatus.jsx";
import Payment from "./membership-temp/Payment.jsx";

// =========================================
// ADMIN DASHBOARD COMPONENTS
// =========================================

import AdminLayout from "./admin/layouts/AdminLayout.jsx";
import Dashboard from "./admin/pages/Dashboard.jsx";
import AdminLogin from "./admin/pages/AdminLogin.jsx";
import Members from "./admin/pages/Members.jsx";
import MembershipApplications from "./admin/pages/MembershipApplications.jsx";
import Settings from "./admin/pages/Settings.jsx";
import Notices from "./admin/pages/Notices.jsx";
import AdminEvents from "./admin/pages/AdminEvents.jsx";
import Donations from "./admin/pages/Donations.jsx";
import AdminAccess from "./admin/pages/AdminAccess.jsx";
import {
  RequestAdminAccess,
  AcceptAdminInvitation,
} from "./admin/pages/AdminAccessPublic.jsx";

// =========================================
// MEMBER COMPONENTS
// =========================================

import MemberRegister from "./pages/MemberRegister.jsx";

// =========================================
// SCROLL TO TOP
// =========================================

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return null;
}

// =========================================
// PUBLIC HOME PAGE
// =========================================

function Home() {
  return (
    <>
      <Hero />
      <Notice />
      <Events />
      <Donation />
      <Gallery />
    </>
  );
}

// =========================================
// PUBLIC WEBSITE LAYOUT
// =========================================

function PublicLayout() {
  return (
    <>
      <TopBarTemp />
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

// =========================================
// ADMIN PLACEHOLDER PAGES
// =========================================

function AdminPlaceholder({ title }) {
  return (
    <section className="admin-placeholder">
      <div className="admin-page-heading">
        <p className="admin-eyebrow">
          ALUMNI ASSOCIATION
        </p>

        <h1>{title}</h1>

        <p>
          This section is being prepared. Its management
          features will be connected in upcoming steps.
        </p>
      </div>
    </section>
  );
}

// =========================================
// 404 PAGE
// =========================================

function NotFound() {
  return (
    <section className="not-found-page">
      <h1>404</h1>
      <h2>Page Not Found</h2>

      <p>
        The page you are looking for does not exist.
      </p>

      <Link to="/">Return to Home</Link>
    </section>
  );
}

// =========================================
// MAIN APP
// =========================================

function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <Routes>

        {/* =================================
            PUBLIC WEBSITE ROUTES
        ================================= */}

        <Route element={<PublicLayout />}>

          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          <Route
            path="/events"
            element={<EventsPage />}
          />

          <Route
            path="/gallery"
            element={<GalleryPage />}
          />

          <Route
            path="/about/founding-member"
            element={<FoundingMember />}
          />

          <Route
            path="/about/core-committee-members"
            element={<CoreCommitteeMembers />}
          />

          <Route
            path="/about/alumni-directory"
            element={<AlumniDirectory />}
          />

          <Route
            path="/about/alumni-achievements"
            element={<AlumniAchivment />}
          />

          <Route
            path="/donate"
            element={<Donate />}
          />

          <Route
            path="/membership"
            element={<Membership />}
          />

          <Route
            path="/membership/status"
            element={<MembershipStatus />}
          />

          <Route
            path="/membership/payment"
            element={<Payment />}
          />

        </Route>

        {/* =================================
            MEMBER REGISTRATION
            STANDALONE PUBLIC PAGE
        ================================= */}

        <Route
          path="/register"
          element={<MemberRegister />}
        />

        {/* =================================
            ADMIN LOGIN
        ================================= */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/request-access"
          element={<RequestAdminAccess />}
        />

        <Route
          path="/admin/accept-invitation"
          element={<AcceptAdminInvitation />}
        />

        {/* =================================
            ADMIN DASHBOARD
        ================================= */}

        <Route
          path="/admin"
          element={<AdminLayout />}
        >

          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="members"
            element={<Members />}
          />

          <Route
            path="membership"
            element={<MembershipApplications />}
          />

          <Route
            path="donations"
            element={<Donations />}
          />

          <Route
            path="events"
            element={<AdminEvents />}
          />

          <Route
            path="notices"
            element={<Notices />}
          />

          <Route
            path="admins"
            element={<AdminAccess />}
          />

          <Route
            path="reports"
            element={
              <AdminPlaceholder title="Reports" />
            }
          />

          <Route
            path="settings"
            element={<Settings />}
          />
        </Route>

        {/* =================================
            404 PAGE
        ================================= */}

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
