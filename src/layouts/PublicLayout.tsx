import { Outlet } from 'react-router-dom';
import { Footer } from '../components/common/Footer';
import { Navbar } from '../components/common/Navbar';

/**
 * Shell layout for public portfolio routes with persistent Navbar and Footer.
 */
export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-warm-bg text-warm-charcoal antialiased">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
