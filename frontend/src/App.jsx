// App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/main/jsx/Dashboard';
import Auth from './components/main/jsx/Auth';
import { useState, useEffect } from 'react';
import Reset from './components/main/jsx/Reset';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  // Verify user token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token by calling a protected endpoint
      fetch('/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (res.ok) {
            setUser({ token });
          } else {
            localStorage.removeItem('token');
          }
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) return <div className="app-loading">Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
          <Route path="/auth" element={!user ? <Auth setUser={setUser} /> : <Navigate to="/dashboard" />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/dashboard" element={user ? <Dashboard setUser={setUser} /> : <Navigate to="/auth" />} />
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/auth"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;