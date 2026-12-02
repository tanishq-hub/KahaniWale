import Navbar from './Navbar';
import Footer from './Footer';
import { PageTransition } from './motion';
import './Layout.css';

export default function Layout() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="site-main">
        <PageTransition />
      </main>
      <Footer />
    </div>
  );
}
