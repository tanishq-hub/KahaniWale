import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import OurWorkPage from './pages/OurWorkPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

const PAGE_TITLES = {
  '/': 'Kahani Wale — Creative & Media Agency',
  '/services': 'Services — Kahani Wale',
  '/about': 'About Us — Kahani Wale',
  '/contact': 'Contact Us — Kahani Wale',
};

function ScrollManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = PAGE_TITLES[pathname] || PAGE_TITLES['/'];
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Preloader />
      <Navbar />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<OurWorkPage />} />
          <Route path="/our-work" element={<Navigate to="/services" replace />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
