import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { AuthCardSkeleton } from './components/ui/Skeletons';
import Home from './pages/Home';

// Route-level code splitting keeps the public bundle small; admin code loads only when needed.
// The loaders are kept so the chunks can also be preloaded in the background (see usePreloadRoutes).
const publicPages = {
  About: () => import('./pages/About'),
  Doctors: () => import('./pages/Doctors'),
  DoctorProfile: () => import('./pages/DoctorProfile'),
  Specialties: () => import('./pages/Specialties'),
  SpecialtyDetail: () => import('./pages/SpecialtyDetail'),
  Services: () => import('./pages/Services'),
  ServiceDetail: () => import('./pages/ServiceDetail'),
  Contact: () => import('./pages/Contact'),
  BookAppointment: () => import('./pages/BookAppointment'),
  Profile: () => import('./pages/Profile'),
  PrivacyPolicy: () => import('./pages/PrivacyPolicy'),
  NotFound: () => import('./pages/NotFound'),
};

const adminPages = {
  Login: () => import('./pages/admin/Login'),
  Dashboard: () => import('./pages/admin/Dashboard'),
  DoctorsAdmin: () => import('./pages/admin/DoctorsAdmin'),
  DoctorEditor: () => import('./pages/admin/DoctorEditor'),
  SpecialtiesAdmin: () => import('./pages/admin/SpecialtiesAdmin'),
  ServicesAdmin: () => import('./pages/admin/ServicesAdmin'),
  Appointments: () => import('./pages/admin/Appointments'),
  PatientsAdmin: () => import('./pages/admin/PatientsAdmin'),
  WebsiteContent: () => import('./pages/admin/WebsiteContent'),
  HomepageEditor: () => import('./pages/admin/HomepageEditor'),
  TestimonialsAdmin: () => import('./pages/admin/TestimonialsAdmin'),
  GalleryAdmin: () => import('./pages/admin/GalleryAdmin'),
  SeoAdmin: () => import('./pages/admin/SeoAdmin'),
  Settings: () => import('./pages/admin/Settings'),
  WhatsAppAdmin: () => import('./pages/admin/WhatsAppAdmin'),
  PaymentsAdmin: () => import('./pages/admin/PaymentsAdmin'),
  DatabaseAdmin: () => import('./pages/admin/DatabaseAdmin'),
  StorageAdmin: () => import('./pages/admin/StorageAdmin'),
};

const About = lazy(publicPages.About);
const Doctors = lazy(publicPages.Doctors);
const DoctorProfile = lazy(publicPages.DoctorProfile);
const Specialties = lazy(publicPages.Specialties);
const SpecialtyDetail = lazy(publicPages.SpecialtyDetail);
const Services = lazy(publicPages.Services);
const ServiceDetail = lazy(publicPages.ServiceDetail);
const Contact = lazy(publicPages.Contact);
const BookAppointment = lazy(publicPages.BookAppointment);
const Profile = lazy(publicPages.Profile);
const PrivacyPolicy = lazy(publicPages.PrivacyPolicy);
const NotFound = lazy(publicPages.NotFound);

const Login = lazy(adminPages.Login);
const Dashboard = lazy(adminPages.Dashboard);
const DoctorsAdmin = lazy(adminPages.DoctorsAdmin);
const DoctorEditor = lazy(adminPages.DoctorEditor);
const SpecialtiesAdmin = lazy(adminPages.SpecialtiesAdmin);
const ServicesAdmin = lazy(adminPages.ServicesAdmin);
const Appointments = lazy(adminPages.Appointments);
const PatientsAdmin = lazy(adminPages.PatientsAdmin);
const WebsiteContent = lazy(adminPages.WebsiteContent);
const HomepageEditor = lazy(adminPages.HomepageEditor);
const TestimonialsAdmin = lazy(adminPages.TestimonialsAdmin);
const GalleryAdmin = lazy(adminPages.GalleryAdmin);
const SeoAdmin = lazy(adminPages.SeoAdmin);
const Settings = lazy(adminPages.Settings);
const WhatsAppAdmin = lazy(adminPages.WhatsAppAdmin);
const PaymentsAdmin = lazy(adminPages.PaymentsAdmin);
const DatabaseAdmin = lazy(adminPages.DatabaseAdmin);
const StorageAdmin = lazy(adminPages.StorageAdmin);

type Loaders = Record<string, () => Promise<unknown>>;

/** Downloads route chunks one by one while the browser is idle, so later navigation doesn't wait for the network. */
function preloadWhenIdle(loaders: Loaders): () => void {
  const queue = Object.values(loaders);
  let cancelPending: () => void = () => undefined;
  let cancelled = false;
  const idle = (cb: () => void) => {
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(cb, { timeout: 3000 });
      cancelPending = () => window.cancelIdleCallback(id);
    } else {
      const id = globalThis.setTimeout(cb, 300);
      cancelPending = () => globalThis.clearTimeout(id);
    }
  };
  const next = () => {
    const load = queue.shift();
    if (!load || cancelled) return;
    load()
      .catch(() => undefined) // a failed preload just means the page loads on demand later
      .finally(() => {
        if (!cancelled) idle(next);
      });
  };
  // Give the current page a head start before using the network for the others.
  const start = window.setTimeout(() => idle(next), 1500);
  return () => {
    cancelled = true;
    window.clearTimeout(start);
    cancelPending();
  };
}

/** Public visitors preload the public pages; the admin area preloads the admin pages. Skipped on data-saver connections. */
function usePreloadRoutes() {
  const inAdmin = useLocation().pathname.startsWith('/admin');
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    return preloadWhenIdle(inAdmin ? adminPages : publicPages);
  }, [inAdmin]);
}

export default function App() {
  usePreloadRoutes();
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="doctors/:slug" element={<DoctorProfile />} />
          <Route path="specialties" element={<Specialties />} />
          <Route path="specialties/:slug" element={<SpecialtyDetail />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="book" element={<BookAppointment />} />
          <Route path="profile" element={<Profile />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<Login />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="doctors" element={<DoctorsAdmin />} />
          <Route path="doctors/:id" element={<DoctorEditor />} />
          <Route path="specialties" element={<SpecialtiesAdmin />} />
          <Route path="services" element={<ServicesAdmin />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="patients" element={<PatientsAdmin />} />
          <Route path="content" element={<WebsiteContent />} />
          <Route path="homepage" element={<HomepageEditor />} />
          <Route path="testimonials" element={<TestimonialsAdmin />} />
          <Route path="gallery" element={<GalleryAdmin />} />
          <Route path="seo" element={<SeoAdmin />} />
          <Route path="whatsapp" element={<WhatsAppAdmin />} />
          <Route path="payments" element={<PaymentsAdmin />} />
          <Route path="settings" element={<Settings />} />
          <Route path="database" element={<DatabaseAdmin />} />
          <Route path="storage" element={<StorageAdmin />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
