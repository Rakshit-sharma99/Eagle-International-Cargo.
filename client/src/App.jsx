import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import TrackPage from './pages/TrackPage.jsx';
import SmoothScroll from './motion/SmoothScroll.jsx';

const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const VisionMissionPage = lazy(() => import('./pages/VisionMissionPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));

export default function App() {
  return (
    <Layout>
      <SmoothScroll />
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/track" element={<TrackPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/vision-mission" element={<VisionMissionPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
