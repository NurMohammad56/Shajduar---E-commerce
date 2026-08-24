import { Outlet } from 'react-router-dom';
import AnnouncementBar, { AnnouncementBarMobile } from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import MobileTabBar from './MobileTabBar';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-bone text-ink">
      <AnnouncementBar />
      <AnnouncementBarMobile />
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
