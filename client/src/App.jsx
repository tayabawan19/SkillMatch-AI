import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import HealthCheck from './pages/HealthCheck.jsx';
import Dashboard from './pages/Dashboard.jsx';
import UploadResume from './pages/UploadResume.jsx';
import TargetJob from './pages/TargetJob.jsx';
import Results from './pages/Results.jsx';
import Recommendations from './pages/Recommendations.jsx';
import History from './pages/History.jsx';
import NotFound from './pages/NotFound.jsx';

// Helper: wraps a page in the login check and the sidebar layout.
function privatePage(page) {
  return (
    <ProtectedRoute>
      <Layout>{page}</Layout>
    </ProtectedRoute>
  );
}

// App: decides which page to show for each URL (Lab 14 routing). ":id" is a URL parameter read with useParams.
function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/status" element={<HealthCheck />} />
      <Route path="/dashboard" element={privatePage(<Dashboard />)} />
      <Route path="/resume" element={privatePage(<UploadResume />)} />
      <Route path="/job" element={privatePage(<TargetJob />)} />
      <Route path="/analyses/:id" element={privatePage(<Results />)} />
      <Route path="/analyses/:id/recommendations" element={privatePage(<Recommendations />)} />
      <Route path="/recommendations" element={privatePage(<Recommendations />)} />
      <Route path="/history" element={privatePage(<History />)} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
