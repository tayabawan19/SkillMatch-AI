import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';

// Component: the app shell for logged-in pages: sidebar on the left, top bar, then the page in <main> (Lab 2/5).
function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:ml-60">
        <TopBar />
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-10">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
