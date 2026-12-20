// Small helpers for talking to our Express API with fetch (Lab 7/8).

// Read the saved login token from the browser's localStorage.
export function getToken() {
  return localStorage.getItem('token');
}

// Save the token and user after login/register.
export function saveLogin(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

// Remove the token and user (logout).
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Read the saved user object, or null if not logged in.
export function getUser() {
  const text = localStorage.getItem('user');
  return text ? JSON.parse(text) : null;
}

// Calls our API. Adds the JWT header, turns objects into JSON, checks response.ok,
// and returns the whole JSON reply ({ success, data, meta }). Throws an Error with
// the server's message if the request failed.
export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body = options.body;
  // FormData (file upload) must be sent as-is; plain objects become JSON text.
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const res = await fetch(`/api${path}`, { ...options, headers, body });

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(`Server error (${res.status}). Please try again.`);
  }

  // Token expired or invalid: clear it and send the user to the login page.
  if (res.status === 401 && token) {
    logout();
    window.location.href = '/login';
  }
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Request failed.');
  }
  return json;
}

// Downloads the PDF report. We cannot use a normal link because the request
// needs the Authorization header, so we fetch it as a Blob and click a temporary link.
export async function downloadReport(analysisId) {
  const res = await fetch(`/api/analyses/${analysisId}/report.pdf`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error('Could not download the report.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `skillmatch-report-${analysisId}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}
