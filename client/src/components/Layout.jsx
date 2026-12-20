import Sidebar from './Sidebar.jsx';

// Component: the app shell for logged-in pages: sidebar on the left, page content in <main> (Lab 2/5).
function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="p-4 md:ml-60 md:p-8">{children}</main>
    </div>
  );
}

export default Layout;
