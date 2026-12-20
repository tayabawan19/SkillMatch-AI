import { Navigate } from 'react-router-dom';
import { getToken } from '../api.js';

// Component: only shows its children if the user is logged in, otherwise redirects to /login.
// (The server still checks the token on every request; this is only for the UI.)
function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default ProtectedRoute;
