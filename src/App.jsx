import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import { SmoothScrollProvider } from './components/motion';
import HomePage from './pages/HomePage';
import PortfolioPage from './pages/PortfolioPage';
import WeddingStoriesPage from './pages/WeddingStoriesPage';
import WeddingStoryDetailPage from './pages/WeddingStoryDetailPage';
import PersonalWorkPage from './pages/PersonalWorkPage';
import PersonalWorkDetailPage from './pages/PersonalWorkDetailPage';
import OurStoryPage from './pages/OurStoryPage';
import ContactPage from './pages/ContactPage';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/wedding-stories" element={<WeddingStoriesPage />} />
              <Route path="/wedding-stories/:slug" element={<WeddingStoryDetailPage />} />
              <Route path="/personal-work" element={<PersonalWorkPage />} />
              <Route path="/personal-work/:slug" element={<PersonalWorkDetailPage />} />
              <Route path="/our-story" element={<OurStoryPage />} />
              <Route path="/about" element={<Navigate to="/our-story" replace />} />
              <Route path="/journey" element={<Navigate to="/our-story#timeline" replace />} />
              <Route path="/my-journey" element={<Navigate to="/our-story#timeline" replace />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/services" element={<Navigate to="/contact#packages" replace />} />
              <Route path="/films" element={<Navigate to="/wedding-stories" replace />} />
              <Route path="/testimonials" element={<Navigate to="/our-story#notes" replace />} />
              <Route
                path="*"
                element={
                  <PlaceholderPage
                    title="Page Not Found"
                    eyebrow="404"
                    description="Looks like that page moved or isn't here anymore."
                    isNotFound
                  />
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
