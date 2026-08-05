import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <div className="ml-64">
        <Header />
        <main className="px-12 py-10 max-w-container mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
